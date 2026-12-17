import { useCallback, useEffect, useState } from "react";

/** Quais painéis laterais do canvas aparecem. Fica salvo no navegador. */
export interface PanelsVisible {
  palette: boolean;
  inspector: boolean;
}

const STORAGE_KEY = "funnely.layout.v1";

function readPanels(): PanelsVisible {
  try {
    const raw = JSON.parse(
      localStorage.getItem(STORAGE_KEY) ?? "null",
    ) as Partial<PanelsVisible> | null;
    return { palette: raw?.palette !== false, inspector: raw?.inspector !== false };
  } catch {
    return { palette: true, inspector: true };
  }
}

function isTypingTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  return el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable;
}

/**
 * Modo foco do canvas: recolher a paleta e o painel da direita, e a tela cheia
 * de verdade (Fullscreen API), que esconde tudo em volta e centraliza o funil.
 *
 * Atalhos (fora de campo de texto): `\` mostra/esconde os dois painéis,
 * `F` entra e sai da tela cheia, Esc sai. `enabled` liga os atalhos só no canvas.
 */
export function useFocusMode(enabled: boolean) {
  const [panels, setPanels] = useState<PanelsVisible>(readPanels);
  const [presenting, setPresenting] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(panels));
  }, [panels]);

  const togglePalette = useCallback(
    () => setPanels((p) => ({ ...p, palette: !p.palette })),
    [],
  );
  const toggleInspector = useCallback(
    () => setPanels((p) => ({ ...p, inspector: !p.inspector })),
    [],
  );
  /** Algum painel aberto: fecha os dois. Os dois fechados: abre os dois. */
  const togglePanels = useCallback(
    () =>
      setPanels((p) => {
        const show = !p.palette && !p.inspector;
        return { palette: show, inspector: show };
      }),
    [],
  );

  const enterPresentation = useCallback(() => {
    setPresenting(true);
    // Sem Fullscreen API (ou recusada), o modo continua ocupando a janela inteira.
    const el = document.documentElement;
    if (!document.fullscreenElement && el.requestFullscreen) {
      el.requestFullscreen().catch(() => undefined);
    }
  }, []);

  const exitPresentation = useCallback(() => {
    setPresenting(false);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => undefined);
  }, []);

  // Esc do navegador sai da tela cheia sem passar pelo nosso keydown.
  useEffect(() => {
    const onChange = () => {
      if (!document.fullscreenElement) setPresenting(false);
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || isTypingTarget(e.target)) return;
      if (e.key === "Escape" && presenting) {
        exitPresentation();
      } else if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        if (presenting) exitPresentation();
        else enterPresentation();
      } else if (e.key === "\\" && !presenting) {
        e.preventDefault();
        togglePanels();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enabled, presenting, enterPresentation, exitPresentation, togglePanels]);

  return {
    panels,
    presenting,
    togglePalette,
    toggleInspector,
    togglePanels,
    enterPresentation,
    exitPresentation,
  };
}
