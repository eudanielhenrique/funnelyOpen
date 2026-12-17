import { useMemo, useState } from "react";
import { FileText, MousePointer2, Search, Share2, Sparkles, Target } from "lucide-react";
import {
  getCatalog,
  groupByGroup,
  type CatalogItem,
  type NodeCategory,
} from "./nodes/catalog";
import { ActionDiamond, AiTile, PageThumb, SocialBadge, SourceBadge } from "./nodes/ItemVisual";

export const DRAG_MIME = "application/funnely-item";

export interface DragPayload {
  category: NodeCategory;
  itemId: string;
}

const TABS: { category: NodeCategory; label: string; icon: typeof Search }[] = [
  { category: "source", label: "Sources", icon: MousePointer2 },
  { category: "page", label: "Pages", icon: FileText },
  { category: "action", label: "Actions", icon: Target },
  { category: "ai", label: "IA", icon: Sparkles },
  { category: "social", label: "Social", icon: Share2 },
];

interface PaletteProps {
  onAdd: (category: NodeCategory, itemId: string) => void;
}

function ItemTile({ item, onAdd }: { item: CatalogItem; onAdd: () => void }) {
  return (
    <button
      key={item.id}
      type="button"
      className="palette-tile"
      draggable
      onDragStart={(e) => {
        const payload: DragPayload = { category: item.category, itemId: item.id };
        e.dataTransfer.setData(DRAG_MIME, JSON.stringify(payload));
        e.dataTransfer.effectAllowed = "move";
      }}
      onClick={onAdd}
      title={`Arraste pro canvas ou clique pra adicionar "${item.label}"`}
    >
      {item.category === "source" && <SourceBadge item={item} size={32} />}
      {item.category === "page" && <PageThumb item={item} scale={0.4} />}
      {item.category === "action" && <ActionDiamond item={item} size={32} />}
      {item.category === "ai" && <AiTile item={item} size={32} />}
      {item.category === "social" && <SocialBadge item={item} size={32} />}
      <span className="palette-tile__label">
        {item.category === "social" ? item.tileLabel : item.label}
      </span>
    </button>
  );
}

export function Palette({ onAdd }: PaletteProps) {
  const [tab, setTab] = useState<NodeCategory>("source");
  const [query, setQuery] = useState("");

  const groups = useMemo(() => {
    const items = getCatalog(tab);
    const q = query.trim().toLowerCase();
    // Busca também pelo grupo: "instagram" acha todos os formatos da rede.
    const filtered = q
      ? items.filter((i) => `${i.label} ${i.group}`.toLowerCase().includes(q))
      : items;
    return groupByGroup(filtered);
  }, [tab, query]);

  return (
    <aside className="palette">
      <div className="palette__search">
        <Search size={14} />
        <input
          placeholder="Search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="palette__tabs">
        {TABS.map(({ category, label, icon: Icon }) => (
          <button
            key={category}
            type="button"
            className={`palette__tab${tab === category ? " active" : ""}`}
            onClick={() => setTab(category)}
          >
            <Icon size={13} /> {label}
          </button>
        ))}
      </div>

      <div className="palette__scroll">
        {groups.length === 0 && <p className="palette__hint">Nada encontrado.</p>}
        {groups.map(([group, items]) => (
          <div key={group} className="palette__group">
            <div className="palette__group-title">{group}</div>
            <div className="palette__grid">
              {items.map((item) => (
                <ItemTile key={item.id} item={item} onAdd={() => onAdd(item.category, item.id)} />
              ))}
            </div>
          </div>
        ))}
        <p className="palette__hint">
          Arraste pro canvas, ou clique pra soltar no centro. Conecte puxando da borda
          de um card até outro.
        </p>
      </div>
    </aside>
  );
}
