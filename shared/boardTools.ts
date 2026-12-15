// Ferramentas MCP do Funnely, compartilhadas entre o server local (stdio,
// funis em ~/.funnely/boards) e o MCP remoto em funnel.kolden.app.br/api/mcp
// (funis no Vercel Blob). Cada lado entrega o próprio armazenamento.
//
// Sem import relativo (ver o comentário em shared/boardMarkdown.ts): o
// catálogo, o gerador de id e o Markdown chegam por parâmetro.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

export interface ToolStepNode {
  id: string;
  type: "step";
  position: { x: number; y: number };
  data: {
    category: "source" | "page" | "action" | "ai" | "social";
    itemId: string;
    label: string;
    notes: string;
    url: string;
    collapsed?: boolean | undefined;
    image?: string | undefined;
    live?: boolean | undefined;
  };
}

export interface ToolAreaNode {
  id: string;
  type: "area";
  position: { x: number; y: number };
  width: number;
  height: number;
  data: { title: string; color: "blue" | "green" | "amber" | "rose" | "violet" | "slate" };
}

export interface ToolNoteNode {
  id: string;
  type: "note";
  position: { x: number; y: number };
  data: { text: string };
}

export type ToolNode = ToolStepNode | ToolAreaNode | ToolNoteNode;

export interface ToolBoard {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  nodes: ToolNode[];
  edges: { id: string; source: string; target: string }[];
  viewport: { x: number; y: number; zoom: number } | null;
  /** Pasta da tela inicial do app (projeto); sem pasta = na raiz. */
  folderId?: string | null;
}

export interface BoardStore {
  /** Do mais recente pro mais antigo. */
  listBoards(): Promise<ToolBoard[]>;
  /** Nome legível de cada pasta ("Cliente / Campanha"), por id. Só onde há pastas. */
  folderLabels?(): Promise<Record<string, string>>;
  readBoard(id: string): Promise<ToolBoard | null>;
  writeBoard(board: ToolBoard): Promise<void>;
  deleteBoard(id: string): Promise<boolean>;
}

export interface CatalogEntry {
  category: string;
  id: string;
  label: string;
  group: string;
}

export interface BoardToolDeps {
  store: BoardStore;
  catalog: readonly CatalogEntry[];
  makeId: () => string;
  /** Onde os funis ficam, pra explicar ao agente (ex: "~/.funnely/boards"). */
  where: string;
  /** boardToMarkdown de shared/boardMarkdown.ts, já com o catálogo. */
  toMarkdown: (board: ToolBoard) => string;
  /** Imagens das notas. Só o MCP remoto tem onde guardar; sem isso as ferramentas de imagem não aparecem. */
  images?: ImageTools;
}

export interface ImageTools {
  /** Link de envio assinado, pra quem tem o arquivo em disco. */
  createUpload(): { uploadUrl: string; expiresAt: string };
  /**
   * Guarda a imagem (ou confere a já enviada) e devolve o caminho que vai na
   * nota e o link público completo. Erro vira mensagem pro agente.
   */
  importImage(source: string): Promise<{ path: string; url: string }>;
}

const isStepNode = (n: ToolNode): n is ToolStepNode => n.type !== "area" && n.type !== "note";

function text(value: unknown) {
  return {
    content: [
      { type: "text" as const, text: typeof value === "string" ? value : JSON.stringify(value, null, 2) },
    ],
  };
}

function errorText(message: string) {
  return { content: [{ type: "text" as const, text: message }], isError: true };
}

const categorySchema = z.enum(["source", "page", "action", "ai", "social"]);
const areaColorSchema = z.enum(["blue", "green", "amber", "rose", "violet", "slate"]);

export function emptyToolBoard(name: string, id: string): ToolBoard {
  const now = new Date().toISOString();
  return { id, name, createdAt: now, updatedAt: now, nodes: [], edges: [], viewport: null };
}

/** Mesmo critério de shared/stepMedia.ts (sem import relativo aqui, ver CLAUDE.md). */
const STEP_IMAGE = /^(\/(?!\/)\S+|https:\/\/\S+)$/i;

// Números com z.coerce: cliente MCP com a lista de ferramentas antiga manda "8900" como texto.
export function registerBoardTools(server: McpServer, deps: BoardToolDeps): void {
  const { store, catalog, makeId, where, toMarkdown } = deps;

  /**
   * Imagem de etapa: caminho do site ou https ficam como vieram; data:image/... é
   * guardado no servidor (só no MCP remoto). "" tira a imagem.
   */
  async function resolveStepImage(value: string): Promise<{ image?: string; error?: string }> {
    const v = value.trim();
    if (!v) return { image: "" };
    if (/^data:image\//i.test(v)) {
      if (!deps.images) return { error: "Imagem em base64 só funciona no MCP do site publicado." };
      try {
        return { image: (await deps.images.importImage(v)).path };
      } catch (err) {
        return { error: err instanceof Error ? err.message : "Falha ao guardar a imagem." };
      }
    }
    if (!STEP_IMAGE.test(v)) {
      return { error: "image precisa ser /imagens/..., /api/images/..., https://... ou data:image/...;base64." };
    }
    return { image: v };
  }
  const describe = (category: string, itemId: string) =>
    catalog.find((i) => i.category === category && i.id === itemId);

  async function mutate(boardId: string, change: (board: ToolBoard) => string | void) {
    const board = await store.readBoard(boardId);
    if (!board) return { board: null, error: `Funil "${boardId}" não encontrado. Use list_boards.` };
    const error = change(board);
    if (error) return { board: null, error };
    board.updatedAt = new Date().toISOString();
    await store.writeBoard(board);
    return { board, error: null };
  }

  server.registerTool(
    "list_catalog_items",
    {
      title: "Listar etapas do catálogo",
      description:
        "Lista os tipos de etapa disponíveis (source = origem de tráfego, page = página, action = evento de conversão, ai = LLM, bloco de IA, automação ou banco de dados, social = formato de rede social como Instagram Stories, ou blog) com id, label e grupo. Use o `id` retornado em add_node.",
      inputSchema: { category: categorySchema.optional() },
    },
    async ({ category }) => text(category ? catalog.filter((i) => i.category === category) : catalog),
  );

  server.registerTool(
    "list_boards",
    {
      title: "Listar funis",
      description: `Lista os funis (mapas) salvos em ${where}, com a pasta (projeto) de cada um quando houver e contagem de etapas, áreas, notas e conexões. Comece por aqui pra achar o id de um funil.`,
      inputSchema: {},
    },
    async () => {
      const [boards, labels] = await Promise.all([store.listBoards(), store.folderLabels?.()]);
      return text(
        boards.map((b) => ({
          id: b.id,
          name: b.name,
          ...(labels ? { folder: (b.folderId && labels[b.folderId]) || null } : {}),
          updatedAt: b.updatedAt,
          steps: b.nodes.filter(isStepNode).length,
          areas: b.nodes.filter((n) => n.type === "area").length,
          notes: b.nodes.filter((n) => n.type === "note").length,
          edges: b.edges.length,
        })),
      );
    },
  );

  server.registerTool(
    "get_board",
    {
      title: "Ler um funil",
      description:
        'Lê um funil. `format: "markdown"` (padrão) devolve o fluxo como árvore indentada, com notas, links e áreas: o jeito mais fácil de entender a ideia do mapa. `format: "json"` devolve o board cru (etapas type "step", áreas type "area", notas type "note", edges e posições), pra editar com precisão.',
      inputSchema: { boardId: z.string(), format: z.enum(["markdown", "json"]).optional() },
    },
    async ({ boardId, format }) => {
      const board = await store.readBoard(boardId);
      if (!board) return errorText(`Funil "${boardId}" não encontrado. Use list_boards.`);
      return text(format === "json" ? board : toMarkdown(board));
    },
  );

  server.registerTool(
    "create_board",
    {
      title: "Criar funil novo",
      description: "Cria um funil vazio com o nome dado e retorna o id dele.",
      inputSchema: { name: z.string().min(1) },
    },
    async ({ name }) => {
      const board = emptyToolBoard(name, makeId());
      await store.writeBoard(board);
      return text({ boardId: board.id, name: board.name });
    },
  );

  server.registerTool(
    "rename_board",
    {
      title: "Renomear funil",
      inputSchema: { boardId: z.string(), name: z.string().min(1) },
    },
    async ({ boardId, name }) => {
      const { error } = await mutate(boardId, (b) => {
        b.name = name;
      });
      return error ? errorText(error) : text({ ok: true });
    },
  );

  server.registerTool(
    "delete_board",
    {
      title: "Excluir funil",
      description: "Apaga o funil inteiro. Só use quando o usuário pedir com todas as letras.",
      inputSchema: { boardId: z.string() },
    },
    async ({ boardId }) => {
      const ok = await store.deleteBoard(boardId);
      return ok ? text({ ok: true }) : errorText(`Funil "${boardId}" não encontrado.`);
    },
  );

  server.registerTool(
    "add_node",
    {
      title: "Adicionar etapa a um funil",
      description:
        "Adiciona uma etapa (source/page/action/ai/social) a um funil existente. `itemId` precisa ser um id válido de list_catalog_items pra essa `category`. Se `x`/`y` não vierem, posiciona automaticamente. `image` (opcional) aparece no lugar do ícone: em página, dentro do mockup de navegador; nas outras, no topo do cartão. Aceita /imagens/..., /api/images/... (de create_image_upload), https ou data:image/...;base64. `live: true` (só página) mostra o site do `url` ao vivo dentro do mockup.",
      inputSchema: {
        boardId: z.string(),
        category: categorySchema,
        itemId: z.string(),
        label: z.string().optional(),
        notes: z.string().optional(),
        url: z.string().optional(),
        image: z.string().optional(),
        live: z.boolean().optional(),
        x: z.coerce.number().optional(),
        y: z.coerce.number().optional(),
      },
    },
    async ({ boardId, category, itemId, label, notes, url, image, live, x, y }) => {
      const entry = describe(category, itemId);
      if (!entry) {
        return errorText(
          `Item "${itemId}" não existe em "${category}". Use list_catalog_items pra ver os ids válidos.`,
        );
      }
      const media = image !== undefined ? await resolveStepImage(image) : {};
      if (media.error) return errorText(media.error);
      const nodeId = makeId();
      const { error } = await mutate(boardId, (b) => {
        const count = b.nodes.filter(isStepNode).length;
        b.nodes.push({
          id: nodeId,
          type: "step",
          position: { x: x ?? 120 + (count % 5) * 220, y: y ?? 120 + Math.floor(count / 5) * 160 },
          data: {
            category,
            itemId,
            label: label ?? entry.label,
            notes: notes ?? "",
            url: url ?? "",
            ...(media.image ? { image: media.image } : {}),
            ...(live && category === "page" ? { live: true } : {}),
          },
        });
      });
      return error ? errorText(error) : text({ nodeId });
    },
  );

  server.registerTool(
    "update_node",
    {
      title: "Editar uma etapa, área ou nota",
      description:
        "Muda um item que já existe: em etapa, `label`, `notes`, `url`, `image` (imagem no lugar do ícone; \"\" tira) e `live` (só página: site ao vivo no mockup); em área, `label` vira o título; em nota, `notes` vira o texto. `x`/`y` movem qualquer item (canto de cima à esquerda); `width` muda a largura de área ou nota e `height` a altura da área. Campos que não vierem ficam como estão.",
      inputSchema: {
        boardId: z.string(),
        nodeId: z.string(),
        label: z.string().optional(),
        notes: z.string().optional(),
        url: z.string().optional(),
        image: z.string().optional(),
        live: z.boolean().optional(),
        x: z.coerce.number().optional(),
        y: z.coerce.number().optional(),
        width: z.coerce.number().min(120).optional(),
        height: z.coerce.number().min(80).optional(),
      },
    },
    async ({ boardId, nodeId, label, notes, url, image, live, x, y, width, height }) => {
      const media = image !== undefined ? await resolveStepImage(image) : {};
      if (media.error) return errorText(media.error);
      const { error } = await mutate(boardId, (b) => {
        const node = b.nodes.find((n) => n.id === nodeId);
        if (!node) return `Item "${nodeId}" não existe nesse funil.`;
        if (node.type !== "step" && (image !== undefined || live !== undefined)) {
          return "image e live só valem para etapa.";
        }
        if (x !== undefined) node.position.x = x;
        if (y !== undefined) node.position.y = y;
        if ((width !== undefined || height !== undefined) && node.type === "step") {
          return "width e height valem para área e nota, não para etapa.";
        }
        if (width !== undefined) (node as { width?: number }).width = width;
        if (height !== undefined && node.type === "area") (node as { height?: number }).height = height;
        if (node.type === "area") {
          if (label !== undefined) node.data.title = label;
        } else if (node.type === "note") {
          if (notes !== undefined) node.data.text = notes;
        } else {
          if (label !== undefined) node.data.label = label;
          if (notes !== undefined) node.data.notes = notes;
          if (url !== undefined) node.data.url = url;
          if (media.image !== undefined) {
            if (media.image) node.data.image = media.image;
            else delete node.data.image;
          }
          if (live !== undefined) {
            if (live && node.data.category === "page") node.data.live = true;
            else delete node.data.live;
          }
        }
      });
      return error ? errorText(error) : text({ ok: true });
    },
  );

  server.registerTool(
    "add_area",
    {
      title: "Adicionar área a um funil",
      description:
        'Adiciona uma área (frame): retângulo de fundo com título e cor pra agrupar etapas, tipo "Pesquisa" ou "Produção". x/y é o canto de cima à esquerda. Etapas cujo centro cai dentro do retângulo andam junto quando a área é arrastada no app. Áreas não têm conexão.',
      inputSchema: {
        boardId: z.string(),
        title: z.string(),
        color: areaColorSchema.optional(),
        x: z.coerce.number(),
        y: z.coerce.number(),
        width: z.coerce.number().min(200).optional(),
        height: z.coerce.number().min(120).optional(),
      },
    },
    async ({ boardId, title, color, x, y, width, height }) => {
      const nodeId = makeId();
      const { error } = await mutate(boardId, (b) => {
        b.nodes.push({
          id: nodeId,
          type: "area",
          position: { x, y },
          width: width ?? 520,
          height: height ?? 340,
          data: { title, color: color ?? "blue" },
        });
      });
      return error ? errorText(error) : text({ nodeId });
    },
  );

  server.registerTool(
    "add_note",
    {
      title: "Adicionar nota a um funil",
      description:
        "Adiciona um texto solto no canvas, pra explicar um trecho do fluxo. Notas não têm conexão. Se a primeira linha for o endereço de uma imagem (/api/images/... ou https terminando em .png/.jpg/.webp/.gif), a nota mostra a imagem e o resto vira legenda.",
      inputSchema: { boardId: z.string(), text: z.string().min(1), x: z.coerce.number(), y: z.coerce.number() },
    },
    async ({ boardId, text: noteText, x, y }) => {
      const nodeId = makeId();
      const { error } = await mutate(boardId, (b) => {
        b.nodes.push({ id: nodeId, type: "note", position: { x, y }, data: { text: noteText } });
      });
      return error ? errorText(error) : text({ nodeId });
    },
  );

  if (deps.images) {
    const images = deps.images;

    server.registerTool(
      "create_image_upload",
      {
        title: "Link pra enviar uma imagem",
        description:
          "Cria um link de envio que vale 15 minutos, pra mandar um print ou imagem do disco sem mandar o arquivo pela conversa. Envie com: curl -X PUT --data-binary @arquivo.png \"<uploadUrl>\". A resposta traz `path`: passe em add_image_note. PNG, JPG, WebP ou GIF, até 4 MB. O link final da imagem é público (quem tem o link vê).",
        inputSchema: {},
      },
      async () => {
        const upload = images.createUpload();
        return text({
          ...upload,
          howTo: `curl -X PUT --data-binary @arquivo.png "${upload.uploadUrl}"`,
        });
      },
    );

    server.registerTool(
      "add_image_note",
      {
        title: "Adicionar imagem a um funil",
        description:
          "Põe uma imagem no canvas, como nota com legenda opcional. `image` pode ser: o `path` devolvido pelo envio de create_image_upload (/api/images/...), um link https público (a imagem é copiada pro Funnely) ou data:image/png;base64,... (só pra imagem pequena). O link final é público.",
        inputSchema: {
          boardId: z.string(),
          image: z.string().min(1),
          caption: z.string().optional(),
          x: z.coerce.number(),
          y: z.coerce.number(),
        },
      },
      async ({ boardId, image, caption, x, y }) => {
        if (!(await store.readBoard(boardId))) {
          return errorText(`Funil "${boardId}" não encontrado. Use list_boards.`);
        }
        let saved: { path: string; url: string };
        try {
          saved = await images.importImage(image);
        } catch (err) {
          return errorText(err instanceof Error ? err.message : "Falha ao guardar a imagem.");
        }
        const nodeId = makeId();
        const noteText = caption?.trim() ? `${saved.path}\n${caption.trim()}` : saved.path;
        const { error } = await mutate(boardId, (b) => {
          b.nodes.push({ id: nodeId, type: "note", position: { x, y }, data: { text: noteText } });
        });
        return error ? errorText(error) : text({ nodeId, imageUrl: saved.url });
      },
    );
  }

  server.registerTool(
    "connect_nodes",
    {
      title: "Conectar duas etapas",
      description:
        "Cria uma seta de sourceNodeId para targetNodeId dentro do mesmo funil. Só liga etapas: áreas e notas não aceitam seta.",
      inputSchema: { boardId: z.string(), sourceNodeId: z.string(), targetNodeId: z.string() },
    },
    async ({ boardId, sourceNodeId, targetNodeId }) => {
      const edgeId = makeId();
      const { error } = await mutate(boardId, (b) => {
        const steps = new Set(b.nodes.filter(isStepNode).map((n) => n.id));
        const all = new Set(b.nodes.map((n) => n.id));
        if (!all.has(sourceNodeId) || !all.has(targetNodeId)) {
          return "sourceNodeId ou targetNodeId não existe nesse funil.";
        }
        if (!steps.has(sourceNodeId) || !steps.has(targetNodeId)) {
          return "Seta só liga etapas. Áreas e notas não têm conexão.";
        }
        b.edges.push({ id: edgeId, source: sourceNodeId, target: targetNodeId });
      });
      return error ? errorText(error) : text({ edgeId });
    },
  );
}
