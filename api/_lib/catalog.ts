import { CATALOG_IDS } from "../../mcp/catalogIds.js";
import { boardToMarkdown } from "../../shared/boardMarkdown.js";
import type { ToolBoard } from "../../shared/boardTools.js";

export const catalog = CATALOG_IDS;

export function describeItem(category: string, itemId: string) {
  return CATALOG_IDS.find((i) => i.category === category && i.id === itemId);
}

export function toMarkdown(board: ToolBoard): string {
  return boardToMarkdown(board, describeItem);
}
