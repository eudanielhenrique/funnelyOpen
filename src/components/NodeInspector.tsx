import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignHorizontalDistributeCenter,
  AlignStartHorizontal,
  AlignStartVertical,
  AlignVerticalDistributeCenter,
  LayoutGrid,
  ListOrdered,
  Trash2,
  type LucideIcon,
} from "lucide-react";
import type { ArrangeKind } from "../lib/align";
import { AREA_COLORS } from "../lib/areas";
import { ROLES, catalogRole } from "../lib/roles";
import type { AreaNode, NoteNode, StepRole } from "../types/funnel";
import { useFunnelStore } from "../store/funnelStore";
import { findCatalogItem } from "./nodes/catalog";
import { StepMediaField } from "./StepMediaField";
import { ActionDiamond, AiTile, PageThumb, SocialBadge, SourceBadge } from "./nodes/ItemVisual";

const ALIGN: { kind: ArrangeKind; title: string; icon: LucideIcon }[] = [
  { kind: "left", title: "Alinhar à esquerda", icon: AlignStartVertical },
  { kind: "center-x", title: "Centralizar na horizontal", icon: AlignCenterVertical },
  { kind: "right", title: "Alinhar à direita", icon: AlignEndVertical },
  { kind: "top", title: "Alinhar no topo", icon: AlignStartHorizontal },
  { kind: "center-y", title: "Centralizar na vertical", icon: AlignCenterHorizontal },
  { kind: "bottom", title: "Alinhar embaixo", icon: AlignEndHorizontal },
];

const DISTRIBUTE: { kind: ArrangeKind; title: string; label: string; icon: LucideIcon }[] = [
  {
    kind: "distribute-x",
    title: "Espaçar igualmente lado a lado",
    label: "Em linha",
    icon: AlignHorizontalDistributeCenter,
  },
  {
    kind: "distribute-y",
    title: "Espaçar igualmente uma embaixo da outra",
    label: "Em coluna",
    icon: AlignVerticalDistributeCenter,
  },
];

function MultiSelection({ ids }: { ids: string[] }) {
  const arrangeSelected = useFunnelStore((s) => s.arrangeSelected);
  const onNodesChange = useFunnelStore((s) => s.onNodesChange);

  return (
    <aside className="inspector">
      <div className="inspector__field">
        <label>Seleção</label>
        <div style={{ color: "var(--text)", fontSize: 13 }}>{ids.length} itens selecionados</div>
      </div>

      <div className="inspector__field">
        <label>Alinhar</label>
        <div className="inspector__align">
          {ALIGN.map(({ kind, title, icon: Icon }) => (
            <button
              key={kind}
              type="button"
              className="inspector__align-btn"
              title={title}
              aria-label={title}
              onClick={() => arrangeSelected(kind)}
            >
              <Icon size={16} />
            </button>
          ))}
        </div>
      </div>

      <div className="inspector__field">
        <label>Organizar</label>
        <div className="inspector__distribute">
          {DISTRIBUTE.map(({ kind, title, label, icon: Icon }) => (
            <button
              key={kind}
              type="button"
              className="inspector__align-btn inspector__align-btn--wide"
              title={title}
              onClick={() => arrangeSelected(kind)}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>
      </div>

      <p className="inspector__empty">
        Shift+clique soma ou tira uma etapa da seleção. Shift+arrastar no fundo
        seleciona várias de uma vez. Arraste qualquer uma pra mover todas.
      </p>

      <button
        type="button"
        className="inspector__delete"
        onClick={() => onNodesChange(ids.map((id) => ({ type: "remove" as const, id })))}
      >
        <Trash2 size={14} style={{ verticalAlign: -2, marginRight: 6 }} />
        Remover {ids.length} itens
      </button>
    </aside>
  );
}

function AreaInspector({ node }: { node: AreaNode }) {
  const updateNodeData = useFunnelStore((s) => s.updateNodeData);
  const onNodesChange = useFunnelStore((s) => s.onNodesChange);
  const organizeArea = useFunnelStore((s) => s.organizeArea);
  const numberAreas = useFunnelStore((s) => s.numberAreas);

  return (
    <aside className="inspector">
      <div className="inspector__field">
        <label htmlFor="area-title">Título da área</label>
        <input
          id="area-title"
          placeholder="Ex: Pesquisa, Squad Heavy User, Produção"
          value={node.data.title}
          onChange={(e) => updateNodeData(node.id, { title: e.target.value })}
        />
      </div>

      <div className="inspector__field">
        <label>Cor</label>
        <div className="inspector__colors">
          {AREA_COLORS.map((c) => (
            <button
              key={c.id}
              type="button"
              title={c.label}
              aria-label={c.label}
              aria-pressed={node.data.color === c.id}
              className={`inspector__color${node.data.color === c.id ? " active" : ""}`}
              style={{ "--swatch": c.hex } as React.CSSProperties}
              onClick={() => updateNodeData(node.id, { color: c.id })}
            />
          ))}
        </div>
      </div>

      <div className="inspector__field">
        <label htmlFor="area-number">Número na ordem do fluxo</label>
        <div className="inspector__row">
          <input
            id="area-number"
            type="number"
            min={1}
            placeholder="sem número"
            value={node.data.number ?? ""}
            onChange={(e) =>
              updateNodeData(node.id, {
                number: e.target.value === "" ? undefined : Math.max(1, Math.round(Number(e.target.value))),
              })
            }
          />
          <button
            type="button"
            className="inspector__align-btn inspector__align-btn--wide"
            title="Numera todas as áreas da esquerda pra direita"
            onClick={numberAreas}
          >
            <ListOrdered size={16} />
            Numerar todas
          </button>
        </div>
      </div>

      <div className="inspector__field">
        <label>Arrumar</label>
        <button
          type="button"
          className="inspector__align-btn inspector__align-btn--wide inspector__full"
          title="Organiza em árvore só as etapas desta área e ajusta o tamanho dela"
          onClick={() => organizeArea(node.id)}
        >
          <LayoutGrid size={16} />
          Organizar etapas da área
        </button>
      </div>

      <p className="inspector__empty">
        Arraste a área pelo título: o que está dentro vai junto. Puxe as bordas pra
        mudar o tamanho. Organizar etapas da área arruma só o que está dentro dela
        (Ctrl+Z desfaz).
      </p>

      <button
        type="button"
        className="inspector__delete"
        onClick={() => onNodesChange([{ type: "remove", id: node.id }])}
      >
        <Trash2 size={14} style={{ verticalAlign: -2, marginRight: 6 }} />
        Remover área (as etapas ficam)
      </button>
    </aside>
  );
}

function NoteInspector({ node }: { node: NoteNode }) {
  const updateNodeData = useFunnelStore((s) => s.updateNodeData);
  const onNodesChange = useFunnelStore((s) => s.onNodesChange);

  return (
    <aside className="inspector">
      <div className="inspector__field">
        <label htmlFor="note-text">Texto da nota</label>
        <textarea
          id="note-text"
          rows={8}
          placeholder="Explique esse trecho do fluxo..."
          value={node.data.text}
          onChange={(e) => updateNodeData(node.id, { text: e.target.value })}
        />
      </div>

      <button
        type="button"
        className="inspector__delete"
        onClick={() => onNodesChange([{ type: "remove", id: node.id }])}
      >
        <Trash2 size={14} style={{ verticalAlign: -2, marginRight: 6 }} />
        Remover nota
      </button>
    </aside>
  );
}

export function NodeInspector() {
  const selectedNodeId = useFunnelStore((s) => s.selectedNodeId);
  const selectedEdgeId = useFunnelStore((s) => s.selectedEdgeId);
  const selectedNodeIds = useFunnelStore((s) => s.selectedNodeIds);
  const board = useFunnelStore((s) => s.currentBoard());
  const updateNodeData = useFunnelStore((s) => s.updateNodeData);
  const onNodesChange = useFunnelStore((s) => s.onNodesChange);
  const onEdgesChange = useFunnelStore((s) => s.onEdgesChange);

  const node = board.nodes.find((n) => n.id === selectedNodeId);
  const edge = board.edges.find((e) => e.id === selectedEdgeId);

  if (selectedNodeIds.length > 1) return <MultiSelection ids={selectedNodeIds} />;

  if (edge) {
    return (
      <aside className="inspector">
        <p className="inspector__empty">Conexão selecionada — Delete/Backspace também remove.</p>
        <button
          type="button"
          className="inspector__delete"
          onClick={() => onEdgesChange([{ type: "remove", id: edge.id }])}
        >
          <Trash2 size={14} style={{ verticalAlign: -2, marginRight: 6 }} />
          Remover conexão
        </button>
      </aside>
    );
  }

  if (!node) {
    return (
      <aside className="inspector">
        <p className="inspector__empty">
          Selecione uma etapa no canvas pra editar nome, link e observações — o que vai
          aparecer aqui é o que você mostra pro cliente. Segure Shift pra selecionar
          várias e alinhar.
        </p>
      </aside>
    );
  }

  if (node.type === "area") return <AreaInspector node={node} />;
  if (node.type === "note") return <NoteInspector node={node} />;

  const item = findCatalogItem(node.data.category, node.data.itemId);
  const suggestedRole = catalogRole(node.data);
  const suggestedLabel = ROLES.find((r) => r.id === suggestedRole)?.label ?? "sem etiqueta";

  return (
    <aside className="inspector">
      <div className="inspector__field">
        <label>Etapa</label>
        <div className="inspector__kind">
          {item?.category === "source" && <SourceBadge item={item} size={22} />}
          {item?.category === "page" && <PageThumb item={item} scale={0.22} />}
          {item?.category === "action" && <ActionDiamond item={item} size={22} />}
          {item?.category === "ai" && <AiTile item={item} size={22} />}
          {item?.category === "social" && <SocialBadge item={item} size={22} />}
          <div>
            <div style={{ color: "var(--text)", fontSize: 13 }}>
              {item?.label ?? "Desconhecido"}
            </div>
            {item && (
              <div style={{ color: "var(--text-faint)", fontSize: 11 }}>{item.group}</div>
            )}
          </div>
        </div>
      </div>

      <div className="inspector__field">
        <label htmlFor="node-label">Nome</label>
        <input
          id="node-label"
          value={node.data.label}
          onChange={(e) => updateNodeData(node.id, { label: e.target.value })}
        />
      </div>

      <div className="inspector__field">
        <label htmlFor="node-role">Papel no fluxo</label>
        <select
          id="node-role"
          value={node.data.role ?? ""}
          onChange={(e) =>
            updateNodeData(node.id, {
              role: e.target.value === "" ? undefined : (e.target.value as StepRole),
            })
          }
        >
          <option value="">Automático ({suggestedLabel})</option>
          {ROLES.map((r) => (
            <option key={r.id} value={r.id}>
              {r.label}: {r.hint}
            </option>
          ))}
          <option value="none">Sem etiqueta</option>
        </select>
      </div>

      <div className="inspector__field">
        <label htmlFor="node-url">Link (opcional)</label>
        <input
          id="node-url"
          placeholder="https://..."
          value={node.data.url}
          onChange={(e) => updateNodeData(node.id, { url: e.target.value })}
        />
      </div>

      <StepMediaField node={node} />

      <div className="inspector__field">
        <label htmlFor="node-notes">Observações</label>
        <textarea
          id="node-notes"
          rows={5}
          placeholder="O que acontece nessa etapa, oferta, gatilho..."
          value={node.data.notes}
          onChange={(e) => updateNodeData(node.id, { notes: e.target.value })}
        />
      </div>

      <button
        type="button"
        className="inspector__delete"
        onClick={() => onNodesChange([{ type: "remove", id: node.id }])}
      >
        <Trash2 size={14} style={{ verticalAlign: -2, marginRight: 6 }} />
        Remover etapa
      </button>
    </aside>
  );
}
