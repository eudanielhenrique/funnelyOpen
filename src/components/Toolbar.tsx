import { useState, type RefObject } from "react";
import {
  ArrowLeft,
  Maximize,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Check,
  ClipboardCopy,
  FileJson,
  ImageDown,
  Monitor,
  Moon,
  Redo2,
  Sun,
  Undo2,
} from "lucide-react";
import { useFunnelStore } from "../store/funnelStore";
import { downloadJson, downloadPng } from "../lib/export";
import type { ThemeChoice, useTheme } from "../hooks/useTheme";
import type { useUndoRedo } from "../hooks/useUndoRedo";
import type { useCloudSync } from "../hooks/useCloudSync";
import type { useFocusMode } from "../hooks/useFocusMode";
import { boardToMarkdown } from "../../shared/boardMarkdown";
import { findCatalogItem, type NodeCategory } from "./nodes/catalog";
import { CloudStatusButton } from "./CloudStatusButton";

/** Plano B quando a API de área de transferência é negada (página sem foco, http). */
function copyWithTextarea(text: string): boolean {
  const el = document.createElement("textarea");
  el.value = text;
  el.setAttribute("readonly", "");
  el.style.position = "fixed";
  el.style.opacity = "0";
  document.body.appendChild(el);
  el.select();
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    el.remove();
  }
}

/** Nome e grupo do item no catálogo, pro Markdown dizer "Facebook Ad (Paid)". */
function describeItem(category: string, itemId: string) {
  const item = findCatalogItem(category as NodeCategory, itemId);
  return item ? { label: item.label, group: item.group } : undefined;
}

const THEME_OPTIONS: { choice: ThemeChoice; icon: typeof Sun; title: string }[] = [
  { choice: "light", icon: Sun, title: "Tema claro" },
  { choice: "system", icon: Monitor, title: "Seguir o sistema" },
  { choice: "dark", icon: Moon, title: "Tema escuro" },
];

export function Toolbar({
  wrapperRef,
  theme,
  undoRedo,
  cloud,
  focus,
  onGoHome,
}: {
  wrapperRef: RefObject<HTMLDivElement | null>;
  theme: ReturnType<typeof useTheme>;
  undoRedo: ReturnType<typeof useUndoRedo>;
  cloud: ReturnType<typeof useCloudSync>;
  focus: ReturnType<typeof useFocusMode>;
  onGoHome: () => void;
}) {
  const board = useFunnelStore((s) => s.currentBoard());
  const { renameBoard, exportBoard } = useFunnelStore.getState();
  const [copied, setCopied] = useState(false);

  async function copyForLlm() {
    const markdown = boardToMarkdown(board, describeItem);
    let ok: boolean;
    try {
      await navigator.clipboard.writeText(markdown);
      ok = true;
    } catch {
      ok = copyWithTextarea(markdown);
    }
    if (!ok) {
      alert("O navegador não deixou copiar. Tente de novo com a página em foco.");
      return;
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <header className="toolbar">
      <button type="button" className="toolbar__brand toolbar__brand--link" onClick={onGoHome}>
        <ArrowLeft size={15} />
        Funnely
      </button>

      <input
        aria-label="Nome do funil"
        value={board.name}
        onChange={(e) => renameBoard(board.id, e.target.value)}
        style={{ width: 220, fontWeight: 500 }}
      />

      <button
        type="button"
        className="toolbar__btn"
        title="Desfazer (Cmd/Ctrl+Z)"
        disabled={!undoRedo.canUndo}
        onClick={undoRedo.undo}
      >
        <Undo2 size={14} />
      </button>
      <button
        type="button"
        className="toolbar__btn"
        title="Refazer (Cmd/Ctrl+Shift+Z)"
        disabled={!undoRedo.canRedo}
        onClick={undoRedo.redo}
      >
        <Redo2 size={14} />
      </button>

      <div className="toolbar__group" role="group" aria-label="Painéis">
        <button
          type="button"
          className={`toolbar__btn${focus.panels.palette ? "" : " active"}`}
          title={`${focus.panels.palette ? "Esconder" : "Mostrar"} a paleta de etapas (tecla \\ esconde e mostra os dois painéis)`}
          aria-pressed={!focus.panels.palette}
          onClick={focus.togglePalette}
        >
          {focus.panels.palette ? <PanelLeftClose size={14} /> : <PanelLeftOpen size={14} />}
        </button>
        <button
          type="button"
          className={`toolbar__btn${focus.panels.inspector ? "" : " active"}`}
          title={`${focus.panels.inspector ? "Esconder" : "Mostrar"} o painel de edição da direita`}
          aria-pressed={!focus.panels.inspector}
          onClick={focus.toggleInspector}
        >
          {focus.panels.inspector ? <PanelRightClose size={14} /> : <PanelRightOpen size={14} />}
        </button>
      </div>

      <span className="toolbar__spacer" />

      <button
        type="button"
        className="toolbar__btn"
        title="Tela cheia: só o funil, centralizado (F). Esc sai."
        onClick={focus.enterPresentation}
      >
        <Maximize size={14} /> Tela cheia
      </button>

      <CloudStatusButton cloud={cloud} compact />

      <button
        type="button"
        className="toolbar__btn"
        title="Copia o funil em Markdown (fluxo em árvore, notas, áreas e links) pra colar numa LLM e ela entender a ideia"
        onClick={() => void copyForLlm()}
      >
        {copied ? <Check size={14} /> : <ClipboardCopy size={14} />}
        {copied ? "Copiado" : "Copiar p/ LLM"}
      </button>
      <button
        type="button"
        className="toolbar__btn"
        title="Exportar como JSON"
        onClick={() => downloadJson(exportBoard(board.id))}
      >
        <FileJson size={14} /> JSON
      </button>
      <button
        type="button"
        className="toolbar__btn"
        title="Exportar como imagem PNG"
        onClick={() => {
          const el = wrapperRef.current;
          if (el) void downloadPng(el, board.name);
        }}
      >
        <ImageDown size={14} /> PNG
      </button>

      <div className="toolbar__theme" role="radiogroup" aria-label="Tema">
        {THEME_OPTIONS.map(({ choice, icon: Icon, title }) => (
          <button
            key={choice}
            type="button"
            role="radio"
            aria-checked={theme.choice === choice}
            className={`toolbar__theme-btn${theme.choice === choice ? " active" : ""}`}
            title={title}
            onClick={() => theme.setChoice(choice)}
          >
            <Icon size={14} />
          </button>
        ))}
      </div>
    </header>
  );
}
