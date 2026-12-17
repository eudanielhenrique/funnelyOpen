import { toPng } from "html-to-image";
import { FUNNEL_FILE_VERSION, type FunnelFile } from "../types/funnel";

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadJson(file: FunnelFile) {
  const blob = new Blob([JSON.stringify(file, null, 2)], {
    type: "application/json",
  });
  downloadBlob(blob, `${slug(file.board.name)}.funnely.json`);
}

/** Renderiza o elemento do canvas (a `.react-flow` viewport) como PNG e baixa. */
export async function downloadPng(canvasEl: HTMLElement, boardName: string) {
  const dataUrl = await toPng(canvasEl, {
    backgroundColor: getComputedStyle(document.body).getPropertyValue("--bg").trim(),
    pixelRatio: 2,
    filter: (node) =>
      !(node instanceof HTMLElement) || !node.classList.contains("react-flow__minimap"),
  });
  const res = await fetch(dataUrl);
  downloadBlob(await res.blob(), `${slug(boardName)}.png`);
}

function slug(name: string): string {
  return (
    name
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "funil"
  );
}

export function readJsonFile(file: File): Promise<FunnelFile> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed?.format !== "funnely-board" || !parsed.board) {
          reject(new Error("Arquivo não é um board válido do Funnely."));
          return;
        }
        // Versão 1 (só etapas) e 2 (com áreas e notas) abrem do mesmo jeito.
        if (typeof parsed.version === "number" && parsed.version > FUNNEL_FILE_VERSION) {
          reject(new Error("Esse arquivo é de uma versão mais nova do Funnely."));
          return;
        }
        resolve(parsed as FunnelFile);
      } catch {
        reject(new Error("JSON inválido."));
      }
    };
    reader.onerror = () => reject(new Error("Falha ao ler o arquivo."));
    reader.readAsText(file);
  });
}
