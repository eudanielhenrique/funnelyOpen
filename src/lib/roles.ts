import { findCatalogItem } from "../components/nodes/catalog";
import type { StepData, StepRole } from "../types/funnel";

/**
 * Papel de uma etapa no fluxo, pra leitura do mapa de longe: quem é agente,
 * o que é ferramenta, onde fica guardado o conhecimento e onde um humano
 * aprova. Canais e formatos (sources, páginas, redes) não ganham etiqueta.
 */
export const ROLES: { id: Exclude<StepRole, "none">; label: string; hint: string; color: string }[] = [
  { id: "agent", label: "Agente", hint: "IA que executa uma tarefa", color: "#8B5CF6" },
  { id: "tool", label: "Ferramenta", hint: "app, API ou modelo", color: "#3B82F6" },
  { id: "database", label: "Banco", hint: "guarda o conhecimento", color: "#14B8A6" },
  { id: "human", label: "Humano", hint: "aprova ou decide", color: "#F97316" },
];

const AGENT_IDS = new Set(["ai-agent", "orchestrator", "agent", "quality-check"]);
const HUMAN_IDS = new Set(["founder", "human-review"]);
const DATABASE_IDS = new Set(["knowledge-base", "embeddings", "memory"]);
const TOOL_IDS = new Set(["tool-mcp", "langchain"]);
const TOOL_GROUPS = new Set(["LLMs", "Automação", "Pesquisa e dados", "Produção e gestão"]);

/** Papel que o item do catálogo sugere, antes de qualquer escolha no painel. */
export function catalogRole(data: Pick<StepData, "category" | "itemId">): StepRole {
  if (data.category !== "ai") return "none";
  if (AGENT_IDS.has(data.itemId)) return "agent";
  if (HUMAN_IDS.has(data.itemId)) return "human";
  if (DATABASE_IDS.has(data.itemId)) return "database";
  if (TOOL_IDS.has(data.itemId)) return "tool";
  const item = findCatalogItem(data.category, data.itemId);
  if (item?.group === "Bancos de dados") return "database";
  if (item && TOOL_GROUPS.has(item.group)) return "tool";
  return "none";
}

/** Papel efetivo: o escolhido no painel, ou o sugerido pelo catálogo. */
export function stepRole(data: Pick<StepData, "category" | "itemId" | "role">): StepRole {
  return data.role ?? catalogRole(data);
}
