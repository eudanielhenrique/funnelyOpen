// Peças das pastas na tela inicial: cartão de pasta, menu "Mover para" e o
// caminho (Todos os funis / Cliente / Campanha). Pasta = projeto, com
// subpastas; a regra de onde cada item aparece mora em shared/boardFolders.ts.
import { useEffect, useRef, type DragEvent, type ReactNode } from "react";
import { ChevronRight, Folder, FolderInput, Home, Pencil, Trash2 } from "lucide-react";
import { folderWithDescendants, type BoardFolder } from "../../shared/boardFolders";
import { useDropTarget, type HomeDragItem } from "../hooks/useDropTarget";

/** Nome editável no próprio cartão: Enter ou sair do campo salva, Esc desiste. */
function NameInput({ value, onDone }: { value: string; onDone: (name: string | null) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    ref.current?.focus();
    ref.current?.select();
  }, []);
  return (
    <input
      ref={ref}
      className="home__card-input"
      defaultValue={value}
      aria-label="Nome da pasta"
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === "Enter") onDone(e.currentTarget.value);
        if (e.key === "Escape") onDone(null);
      }}
      onBlur={(e) => onDone(e.currentTarget.value)}
    />
  );
}

export function FolderCard({
  folder,
  boardCount,
  folderCount,
  editing,
  menu,
  canDrop,
  onDropItem,
  onOpen,
  onRename,
  onStartRename,
  onOpenMenu,
  onDelete,
  onDragStart,
  onDragEnd,
}: {
  folder: BoardFolder;
  /** Funis dentro, contando as subpastas. */
  boardCount: number;
  /** Subpastas diretas. */
  folderCount: number;
  editing: boolean;
  /** Menu "Mover para" aberto neste cartão. */
  menu: ReactNode;
  canDrop: (folderId: string | null) => boolean;
  onDropItem: (folderId: string | null) => void;
  onOpen: () => void;
  onRename: (name: string | null) => void;
  onStartRename: () => void;
  onOpenMenu: () => void;
  onDelete: () => void;
  onDragStart: (e: DragEvent) => void;
  onDragEnd: () => void;
}) {
  const drop = useDropTarget(folder.id, canDrop, onDropItem);
  const meta = [
    `${boardCount} ${boardCount === 1 ? "funil" : "funis"}`,
    folderCount > 0 ? `${folderCount} ${folderCount === 1 ? "pasta" : "pastas"}` : null,
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <div
      className={`home__card home__card--folder${drop.over ? " home__card--drop" : ""}${menu ? " home__card--menu" : ""}`}
      role="button"
      tabIndex={0}
      draggable={!editing}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onClick={() => !editing && onOpen()}
      onKeyDown={(e) => {
        if (editing) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen();
        }
      }}
      {...drop.props}
    >
      {!editing && (
        <div className="home__card-actions">
          <button
            type="button"
            title="Renomear"
            onClick={(e) => {
              e.stopPropagation();
              onStartRename();
            }}
          >
            <Pencil size={13} />
          </button>
          <button
            type="button"
            title="Mover para"
            onClick={(e) => {
              e.stopPropagation();
              onOpenMenu();
            }}
          >
            <FolderInput size={13} />
          </button>
          <button
            type="button"
            title="Excluir a pasta e tudo dentro dela"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
          >
            <Trash2 size={13} />
          </button>
        </div>
      )}
      {menu}
      <Folder className="home__folder-icon" size={22} />
      {editing ? (
        <NameInput value={folder.name} onDone={onRename} />
      ) : (
        <div className="home__card-name">{folder.name}</div>
      )}
      <div className="home__card-meta">{meta}</div>
    </div>
  );
}

/** Destinos de "Mover para": tela inicial e a árvore de pastas, indentada. */
export function MoveMenu({
  item,
  folders,
  currentParent,
  onPick,
  onClose,
}: {
  item: HomeDragItem;
  /** Só as pastas que existem. */
  folders: BoardFolder[];
  /** Onde o item está hoje (fica marcado e não dá pra escolher). */
  currentParent: string | null;
  onPick: (folderId: string | null) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  // Pasta não entra nela mesma nem numa subpasta dela.
  const blocked = item.kind === "folder" ? folderWithDescendants(item.id, folders) : new Set<string>();
  const rows: { folder: BoardFolder; depth: number }[] = [];
  const walk = (parentId: string | null, depth: number) => {
    const children = folders
      .filter((f) => f.parentId === parentId)
      .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
    for (const f of children) {
      if (blocked.has(f.id)) continue;
      rows.push({ folder: f, depth });
      walk(f.id, depth + 1);
    }
  };
  walk(null, 0);

  return (
    <div
      ref={ref}
      className="home__move-menu"
      role="menu"
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <div className="home__move-title">Mover para</div>
      <button
        type="button"
        role="menuitem"
        disabled={currentParent === null}
        onClick={() => onPick(null)}
      >
        <Home size={13} /> Todos os funis
      </button>
      {rows.map(({ folder, depth }) => (
        <button
          key={folder.id}
          type="button"
          role="menuitem"
          disabled={currentParent === folder.id}
          style={{ paddingLeft: 10 + depth * 14 }}
          onClick={() => onPick(folder.id)}
        >
          <Folder size={13} /> {folder.name}
        </button>
      ))}
      {rows.length === 0 && <div className="home__move-empty">Nenhuma outra pasta ainda.</div>}
    </div>
  );
}

function Crumb({
  folderId,
  label,
  current,
  canDrop,
  onDropItem,
  onNavigate,
}: {
  folderId: string | null;
  label: ReactNode;
  current: boolean;
  canDrop: (folderId: string | null) => boolean;
  onDropItem: (folderId: string | null) => void;
  onNavigate: (folderId: string | null) => void;
}) {
  const drop = useDropTarget(folderId, canDrop, onDropItem);
  return (
    <button
      type="button"
      className={`home__crumb${current ? " home__crumb--current" : ""}${drop.over ? " home__crumb--drop" : ""}`}
      aria-current={current ? "page" : undefined}
      onClick={() => onNavigate(folderId)}
      {...drop.props}
    >
      {label}
    </button>
  );
}

/** Caminho até a pasta aberta; cada pedaço abre a pasta e aceita item arrastado. */
export function Breadcrumbs({
  path,
  canDrop,
  onDropItem,
  onNavigate,
}: {
  path: BoardFolder[];
  canDrop: (folderId: string | null) => boolean;
  onDropItem: (folderId: string | null) => void;
  onNavigate: (folderId: string | null) => void;
}) {
  return (
    <nav className="home__crumbs" aria-label="Pastas">
      <Crumb
        folderId={null}
        label={
          <>
            <Home size={14} /> Todos os funis
          </>
        }
        current={path.length === 0}
        canDrop={canDrop}
        onDropItem={onDropItem}
        onNavigate={onNavigate}
      />
      {path.map((f, i) => (
        <span key={f.id} className="home__crumb-step">
          <ChevronRight size={14} className="home__crumb-sep" />
          <Crumb
            folderId={f.id}
            label={f.name}
            current={i === path.length - 1}
            canDrop={canDrop}
            onDropItem={onDropItem}
            onNavigate={onNavigate}
          />
        </span>
      ))}
    </nav>
  );
}
