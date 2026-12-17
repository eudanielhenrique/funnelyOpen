// Funil em Markdown, pensado pra uma LLM entender o fluxo: o desenho vira uma
// árvore indentada (de onde vem o tráfego, por onde passa, onde converte),
// com notas, links, áreas e textos soltos. Usado pela API (/api/boards/:id?
// format=md), pelo MCP remoto e pelo botão "Copiar para LLM" do app.
//
// Sem import relativo de propósito: este arquivo é lido pelo app (Vite), pelo
// server MCP local (Node puro) e pelas funções da Vercel, cada um com uma
// regra diferente de extensão de import. Os tipos abaixo são o mínimo do
// formato do board (FunnelBoard em src/types/funnel.ts e mcp/store.ts).

export interface MdNode {
  id: string;
  type?: string | undefined;
  position: { x: number; y: number };
  width?: number | undefined;
  height?: number | undefined;
  measured?: { width?: number | undefined; height?: number | undefined } | undefined;
  data: Record<string, unknown>;
}

export interface MdEdge {
  source: string;
  target: string;
}

export interface MdBoard {
  id: string;
  name: string;
  createdAt?: string | undefined;
  updatedAt: string;
  nodes: MdNode[];
  edges: MdEdge[];
}

/** Nome e grupo do item no catálogo (ex: "Facebook Ad", "Paid"). */
export type DescribeItem = (
  category: string,
  itemId: string,
) => { label: string; group: string } | undefined;

const CATEGORY_LABEL: Record<string, string> = {
  source: "origem de tráfego",
  page: "página",
  action: "ação/conversão",
  ai: "IA, automação ou dados",
  social: "rede social",
};

const AREA_COLOR_LABEL: Record<string, string> = {
  blue: "azul",
  green: "verde",
  amber: "âmbar",
  rose: "rosa",
  violet: "violeta",
  slate: "cinza",
};

const DEFAULT_W = 220;
const DEFAULT_H = 100;

const isArea = (n: MdNode) => n.type === "area";
const isNote = (n: MdNode) => n.type === "note";
const isStep = (n: MdNode) => !isArea(n) && !isNote(n);

function str(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function oneLine(text: string): string {
  return text.replace(/\s*\n+\s*/g, " / ");
}

function size(n: MdNode) {
  return {
    w: n.measured?.width ?? n.width ?? DEFAULT_W,
    h: n.measured?.height ?? n.height ?? DEFAULT_H,
  };
}

function byPosition(a: MdNode, b: MdNode) {
  return a.position.y - b.position.y || a.position.x - b.position.x;
}

export function boardToMarkdown(board: MdBoard, describe: DescribeItem): string {
  const steps = board.nodes.filter(isStep);
  const areas = board.nodes.filter(isArea).sort(byPosition);
  const notes = board.nodes.filter(isNote).sort(byPosition);
  const byId = new Map(steps.map((n) => [n.id, n]));

  // Área de cada etapa: a primeira cujo retângulo contém o centro da etapa.
  const areaOf = new Map<string, string>();
  for (const area of areas) {
    const { w, h } = size(area);
    for (const n of steps) {
      if (areaOf.has(n.id)) continue;
      const s = size(n);
      const cx = n.position.x + s.w / 2;
      const cy = n.position.y + s.h / 2;
      const { x, y } = area.position;
      if (cx >= x && cx <= x + w && cy >= y && cy <= y + h) {
        areaOf.set(n.id, str(area.data.title) || "Área sem título");
      }
    }
  }

  const children = new Map<string, MdNode[]>(steps.map((n) => [n.id, []]));
  const hasParent = new Set<string>();
  const edges = board.edges.filter(
    (e) => byId.has(e.source) && byId.has(e.target) && e.source !== e.target,
  );
  for (const e of edges) {
    const list = children.get(e.source)!;
    if (list.some((c) => c.id === e.target)) continue;
    list.push(byId.get(e.target)!);
    hasParent.add(e.target);
  }
  for (const list of children.values()) list.sort(byPosition);

  // Nome da etapa: o rótulo editado, senão o do catálogo.
  const stepName = (n: MdNode) => {
    const itemId = str(n.data.itemId);
    return str(n.data.label) || describe(str(n.data.category), itemId)?.label || itemId || "Etapa";
  };

  const describeStep = (n: MdNode) => {
    const category = str(n.data.category);
    const itemId = str(n.data.itemId);
    const item = describe(category, itemId);
    const label = stepName(n);
    const kind = [CATEGORY_LABEL[category] ?? category, item?.group]
      .filter(Boolean)
      .join(" · ");
    const extras: string[] = [];
    if (item && item.label !== label) extras.push(`tipo: ${item.label}`);
    const area = areaOf.get(n.id);
    if (area) extras.push(`área: ${area}`);
    const url = str(n.data.url);
    if (url) extras.push(`link: ${url}`);
    const image = str(n.data.image);
    if (image) extras.push(`imagem: ${image}`);
    if (n.data.live === true && url) extras.push("página ao vivo no mockup");
    const notesText = str(n.data.notes);
    if (notesText) extras.push(`notas: ${oneLine(notesText)}`);
    return `**${label}** (${kind})${extras.length ? ` — ${extras.join(" — ")}` : ""}`;
  };

  const lines: string[] = [];
  lines.push(`# ${board.name}`);
  lines.push("");
  lines.push(
    `> Funil desenhado no Funnely. ${steps.length} etapas, ${edges.length} conexões, ` +
      `${areas.length} áreas, ${notes.length} notas. Atualizado em ${board.updatedAt}.`,
  );
  lines.push(
    "> Cada item indentado é a etapa seguinte do fluxo (a seta sai do item de cima). " +
      'Uma etapa que já apareceu antes aparece de novo como "↪ ... (ver acima)".',
  );

  if (areas.length > 0) {
    lines.push("", "## Áreas");
    for (const area of areas) {
      const title = str(area.data.title) || "Área sem título";
      const color = AREA_COLOR_LABEL[str(area.data.color)] ?? str(area.data.color);
      const inside = steps
        .filter((n) => areaOf.get(n.id) === title)
        .sort(byPosition)
        .map(stepName);
      lines.push(`- **${title}**${color ? ` (${color})` : ""}: ${inside.join(", ") || "sem etapas"}`);
    }
  }

  lines.push("", "## Fluxo");
  const printed = new Set<string>();
  const walk = (n: MdNode, depth: number) => {
    const indent = "  ".repeat(depth);
    if (printed.has(n.id)) {
      lines.push(`${indent}- ↪ ${stepName(n)} (ver acima)`);
      return;
    }
    printed.add(n.id);
    lines.push(`${indent}- ${describeStep(n)}`);
    for (const child of children.get(n.id) ?? []) walk(child, depth + 1);
  };
  const roots = steps.filter((n) => !hasParent.has(n.id) && (children.get(n.id)?.length ?? 0) > 0);
  for (const root of roots.sort(byPosition)) walk(root, 0);
  // Ciclos sem raiz: começa pela etapa mais alta que sobrou.
  for (const n of [...steps].sort(byPosition)) {
    if (!printed.has(n.id) && (children.get(n.id)?.length ?? 0) > 0) walk(n, 0);
  }
  if (printed.size === 0) lines.push("_Nenhuma conexão ainda._");

  const loose = steps.filter((n) => !printed.has(n.id)).sort(byPosition);
  if (loose.length > 0) {
    lines.push("", "## Etapas sem conexão");
    for (const n of loose) lines.push(`- ${describeStep(n)}`);
  }

  if (notes.length > 0) {
    lines.push("", "## Notas no canvas");
    for (const note of notes) lines.push(`- ${oneLine(str(note.data.text))}`);
  }

  return lines.join("\n") + "\n";
}
