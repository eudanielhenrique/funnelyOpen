// Pastas da tela inicial (projetos), com subpastas. Usado pelo app, pelas
// funções da Vercel e pelos MCPs: sem import relativo (ver CLAUDE.md).
//
// Cada funil diz em qual pasta está (`folderId` no board). A lista de pastas
// é um arquivo só no servidor; pasta apagada fica na lista com `deletedAt`
// (a lápide), pra a exclusão chegar nos outros navegadores em vez de a pasta
// "voltar" de quem ainda não sabia.

export interface BoardFolder {
  id: string;
  name: string;
  /** Pasta mãe; null = na tela inicial. */
  parentId: string | null;
  createdAt: string;
  /** Muda a cada renomear, mover ou excluir: decide quem vence ao juntar. */
  updatedAt: string;
  deletedAt?: string;
}

/**
 * Junta duas listas de pastas: por id, vence a versão com `updatedAt` mais
 * novo. Nada some: pasta que só um lado tem entra, lápide entra como lápide.
 */
export function mergeFolders(a: readonly BoardFolder[], b: readonly BoardFolder[]): BoardFolder[] {
  const byId = new Map<string, BoardFolder>();
  for (const f of [...a, ...b]) {
    const current = byId.get(f.id);
    if (!current || f.updatedAt > current.updatedAt) byId.set(f.id, f);
  }
  return [...byId.values()].sort((x, y) => x.createdAt.localeCompare(y.createdAt) || x.id.localeCompare(y.id));
}

/** Pastas que existem (sem as lápides). */
export function liveFolders(folders: readonly BoardFolder[]): BoardFolder[] {
  return folders.filter((f) => !f.deletedAt);
}

/**
 * Pasta onde o item aparece de fato: se a pasta dele (ou alguma acima) foi
 * apagada ou não existe aqui, ele aparece na tela inicial. Assim um funil
 * nunca fica escondido numa pasta que ninguém consegue abrir.
 */
export function effectiveFolderId(
  folderId: string | null | undefined,
  folders: readonly BoardFolder[],
): string | null {
  if (!folderId) return null;
  const live = new Map(liveFolders(folders).map((f) => [f.id, f]));
  const seen = new Set<string>();
  let id: string | null = folderId;
  while (id) {
    if (seen.has(id)) return null; // ciclo: não deveria acontecer, mas não trava
    seen.add(id);
    const f = live.get(id);
    if (!f) return null;
    id = f.parentId;
  }
  return folderId;
}

/** A pasta e todas as que estão dentro dela, em qualquer nível. */
export function folderWithDescendants(id: string, folders: readonly BoardFolder[]): Set<string> {
  const out = new Set([id]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const f of folders) {
      if (f.parentId && out.has(f.parentId) && !out.has(f.id)) {
        out.add(f.id);
        grew = true;
      }
    }
  }
  return out;
}

/** Caminho da raiz até a pasta (inclusive). Vazio se ela não existe. */
export function folderPath(id: string | null, folders: readonly BoardFolder[]): BoardFolder[] {
  const live = new Map(liveFolders(folders).map((f) => [f.id, f]));
  const path: BoardFolder[] = [];
  const seen = new Set<string>();
  let current = id ? live.get(id) : undefined;
  while (current && !seen.has(current.id)) {
    seen.add(current.id);
    path.unshift(current);
    current = current.parentId ? live.get(current.parentId) : undefined;
  }
  return path;
}

/** "Cliente X / Campanha" — pra LLM e MCP entenderem onde o funil está. */
export function folderLabel(id: string | null | undefined, folders: readonly BoardFolder[]): string | null {
  const path = folderPath(effectiveFolderId(id, folders), folders);
  return path.length > 0 ? path.map((f) => f.name).join(" / ") : null;
}

/** Formato mínimo pra aceitar uma lista de pastas vinda da rede. */
export function asFolders(value: unknown): BoardFolder[] | null {
  const raw = (value as { folders?: unknown })?.folders ?? value;
  if (!Array.isArray(raw)) return null;
  const out: BoardFolder[] = [];
  for (const item of raw) {
    const f = item as Partial<BoardFolder> | null;
    if (!f || typeof f !== "object") return null;
    if (typeof f.id !== "string" || !f.id || typeof f.name !== "string") return null;
    if (typeof f.updatedAt !== "string") return null;
    out.push({
      id: f.id,
      name: f.name,
      parentId: typeof f.parentId === "string" && f.parentId ? f.parentId : null,
      createdAt: typeof f.createdAt === "string" ? f.createdAt : f.updatedAt,
      updatedAt: f.updatedAt,
      ...(typeof f.deletedAt === "string" ? { deletedAt: f.deletedAt } : {}),
    });
  }
  return out;
}
