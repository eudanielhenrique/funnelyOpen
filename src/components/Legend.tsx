import { useState } from "react";
import { Bot, Database, Info, User, Wrench, X, type LucideIcon } from "lucide-react";
import { Panel } from "@xyflow/react";
import { ROLES } from "../lib/roles";
import type { StepRole } from "../types/funnel";

const ICONS: Record<Exclude<StepRole, "none">, LucideIcon> = {
  agent: Bot,
  tool: Wrench,
  database: Database,
  human: User,
};

const STORAGE_KEY = "funnely.legend.open";

/**
 * Legenda fixa no canto do canvas: o que cada etiqueta de papel quer dizer
 * e como ler as áreas. Fecha num botão pequeno; a escolha fica salva.
 */
export function Legend() {
  const [open, setOpen] = useState(() => localStorage.getItem(STORAGE_KEY) !== "0");
  const toggle = (next: boolean) => {
    setOpen(next);
    localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
  };

  if (!open) {
    return (
      <Panel position="bottom-left" className="legend-dock">
        <button
          type="button"
          className="canvas__organize-btn"
          title="Mostrar a legenda do mapa"
          onClick={() => toggle(true)}
        >
          <Info size={14} />
          Legenda
        </button>
      </Panel>
    );
  }

  return (
    <Panel position="bottom-left" className="legend legend-dock">
      <div className="legend__head">
        <span>Legenda</span>
        <button
          type="button"
          className="legend__close"
          title="Esconder a legenda"
          aria-label="Esconder a legenda"
          onClick={() => toggle(false)}
        >
          <X size={13} />
        </button>
      </div>
      <ul className="legend__list">
        {ROLES.map((r) => {
          const Icon = ICONS[r.id];
          return (
            <li key={r.id}>
              <span className={`role-tag role-tag--${r.id}`}>
                <Icon size={10} strokeWidth={2.5} />
                {r.label}
              </span>
              <span className="legend__hint">{r.hint}</span>
            </li>
          );
        })}
        <li>
          <span className="legend__area">1</span>
          <span className="legend__hint">área do processo, na ordem dos números</span>
        </li>
      </ul>
    </Panel>
  );
}
