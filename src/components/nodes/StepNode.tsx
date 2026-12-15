import { Handle, Position, type NodeProps } from "@xyflow/react";
import { Bot, Database, Minus, User, Wrench, type LucideIcon } from "lucide-react";
import { ROLES, stepRole } from "../../lib/roles";
import { useFunnelStore } from "../../store/funnelStore";
import { findCatalogItem } from "./catalog";
import { ActionDiamond, AiTile, PageThumb, SocialBadge, SourceBadge } from "./ItemVisual";
import { PageWindow, StepImage } from "./StepMedia";
import { isLiveUrl, isStepImageSrc } from "../../../shared/stepMedia";
import type { StepNode as StepNodeType, StepRole } from "../../types/funnel";

const ROLE_ICONS: Record<Exclude<StepRole, "none">, LucideIcon> = {
  agent: Bot,
  tool: Wrench,
  database: Database,
  human: User,
};

/** Etiqueta do papel no topo do cartão (Agente, Ferramenta, Banco, Humano). */
function RoleTag({ role }: { role: StepRole }) {
  if (role === "none") return null;
  const info = ROLES.find((r) => r.id === role)!;
  const Icon = ROLE_ICONS[role];
  return (
    <div className={`role-tag role-tag--${role}`}>
      <Icon size={10} strokeWidth={2.5} />
      {info.label}
    </div>
  );
}

function StepBody({ id, data }: Pick<NodeProps<StepNodeType>, "id" | "data">) {
  const isSelected = useFunnelStore((s) => s.selectedNodeIds.includes(id));
  const item = findCatalogItem(data.category, data.itemId);
  const role = stepRole(data);
  const selectedClass = (isSelected ? " selected" : "") + (role !== "none" ? ` step-node--role-${role}` : "");

  const image = isStepImageSrc(data.image) ? data.image.trim() : undefined;

  if (item?.category === "page") {
    const liveUrl = data.live && isLiveUrl(data.url) ? data.url.trim() : undefined;
    const media = Boolean(liveUrl || image);
    return (
      <div className={`step-node step-node--page${media ? " step-node--page-media" : ""}${selectedClass}`}>
        <Handle type="target" position={Position.Left} />
        {media ? <PageWindow image={image} liveUrl={liveUrl} label={data.label} /> : <PageThumb item={item} />}
        <div className="step-node__caption">{data.label}</div>
        <Handle type="source" position={Position.Right} />
      </div>
    );
  }

  // Com imagem, toda categoria vira cartão: a imagem em cima, o ícone pequeno e o nome embaixo.
  if (image && item) {
    return (
      <div className={`step-node step-node--source step-node--with-media${selectedClass}`}>
        <Handle type="target" position={Position.Left} />
        <RoleTag role={role} />
        <StepImage src={image} label={data.label} />
        <div className="step-node__head">
          {item.category === "source" && <SourceBadge item={item} size={22} />}
          {item.category === "action" && <ActionDiamond item={item} size={22} />}
          {item.category === "ai" && <AiTile item={item} size={22} />}
          {item.category === "social" && <SocialBadge item={item} size={22} />}
          <span className="step-node__label">{data.label}</span>
        </div>
        {data.notes && <div className="step-node__notes">{data.notes}</div>}
        <Handle type="source" position={Position.Right} />
      </div>
    );
  }

  if (item?.category === "action") {
    return (
      <div className={`step-node step-node--action${selectedClass}`}>
        <Handle type="target" position={Position.Left} />
        <ActionDiamond item={item} />
        <span className="step-node__label">{data.label}</span>
        <Handle type="source" position={Position.Right} />
      </div>
    );
  }

  if (item?.category === "ai") {
    return (
      <div className={`step-node step-node--source step-node--ai${selectedClass}`}>
        <Handle type="target" position={Position.Left} />
        <RoleTag role={role} />
        <div className="step-node__head">
          <AiTile item={item} size={26} />
          <span className="step-node__label">{data.label}</span>
        </div>
        {data.notes && <div className="step-node__notes">{data.notes}</div>}
        <Handle type="source" position={Position.Right} />
      </div>
    );
  }

  if (item?.category === "social") {
    return (
      <div className={`step-node step-node--source step-node--social${selectedClass}`}>
        <Handle type="target" position={Position.Left} />
        <RoleTag role={role} />
        <div className="step-node__head">
          <SocialBadge item={item} size={26} />
          <span className="step-node__label">{data.label}</span>
        </div>
        {data.notes && <div className="step-node__notes">{data.notes}</div>}
        <Handle type="source" position={Position.Right} />
      </div>
    );
  }

  return (
    <div className={`step-node step-node--source${selectedClass}`}>
      <Handle type="target" position={Position.Left} />
      <RoleTag role={role} />
      <div className="step-node__head">
        {item && <SourceBadge item={item} size={24} />}
        <span className="step-node__label">{data.label}</span>
      </div>
      {data.notes && <div className="step-node__notes">{data.notes}</div>}
      <Handle type="source" position={Position.Right} />
    </div>
  );
}

/**
 * Botão de recolher/expandir o ramo, como no MindMeister: aparece na ponta
 * direita de toda etapa que tem filhos. Recolhido, mostra quantas etapas
 * estão escondidas.
 */
function BranchToggle({ id, data }: Pick<NodeProps<StepNodeType>, "id" | "data">) {
  const toggleCollapse = useFunnelStore((s) => s.toggleCollapse);
  if (!data.branchCount) return null;
  const collapsed = Boolean(data.collapsed);
  const title = collapsed
    ? `Expandir ramo (${data.hiddenCount ?? 0} etapas escondidas)`
    : "Recolher ramo";
  return (
    <button
      type="button"
      className={`branch-toggle nodrag nopan${collapsed ? " branch-toggle--collapsed" : ""}`}
      title={title}
      aria-label={title}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        toggleCollapse(id);
      }}
    >
      {collapsed ? `+${data.hiddenCount ?? 0}` : <Minus size={11} strokeWidth={3} />}
    </button>
  );
}

export function StepNode({ id, data }: NodeProps<StepNodeType>) {
  return (
    <>
      <StepBody id={id} data={data} />
      <BranchToggle id={id} data={data} />
    </>
  );
}
