import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import {
  Copy,
  FolderCheck,
  FolderCog,
  FolderInput,
  FolderPlus,
  FolderSync,
  Monitor,
  Moon,
  Plus,
  Sun,
  Trash2,
  Upload,
} from "lucide-react";
import { useFunnelStore } from "../store/funnelStore";
import { readJsonFile } from "../lib/export";
import { isStep } from "../types/funnel";
import type { useFolderSync } from "../hooks/useFolderSync";
import type { useCloudSync } from "../hooks/useCloudSync";
import { CloudStatusButton } from "./CloudStatusButton";
import type { ThemeChoice, useTheme } from "../hooks/useTheme";
import {
  effectiveFolderId,
  folderPath,
  folderWithDescendants,
  liveFolders,
} from "../../shared/boardFolders";
import { Breadcrumbs, FolderCard, MoveMenu } from "./HomeFolders";
import { HOME_DRAG_MIME, type HomeDragItem } from "../hooks/useDropTarget";

const THEME_OPTIONS: { choice: ThemeChoice; icon: typeof Sun; title: string }[] = [
  { choice: "light", icon: Sun, title: "Tema claro" },
  { choice: "system", icon: Monitor, title: "Seguir o sistema" },
  { choice: "dark", icon: Moon, title: "Tema escuro" },
];

function relativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const min = Math.round(diffMs / 60000);
  if (min < 1) return "agora mesmo";
  if (min < 60) return `há ${min} min`;
  const hours = Math.round(min / 60);
  if (hours < 24) return `há ${hours}h`;
  const days = Math.round(hours / 24);
  if (days < 30) return `há ${days}d`;
  return new Date(iso).toLocaleDateString("pt-BR");
}

export function HomeScreen({
  onOpen,
  folderId: requestedFolderId,
  onFolderChange,
  folderSync,
  cloud,
  theme,
}: {
  onOpen: (boardId: string) => void;
  /** Pasta aberta na tela inicial; null = todos os funis. */
  folderId: string | null;
  onFolderChange: (folderId: string | null) => void;
  folderSync: ReturnType<typeof useFolderSync>;
  cloud: ReturnType<typeof useCloudSync>;
  theme: ReturnType<typeof useTheme>;
}) {
  const boards = useFunnelStore((s) => s.boards);
  const allFolders = useFunnelStore((s) => s.folders);
  const {
    createBoard,
    duplicateBoard,
    deleteBoard,
    importBoard,
    createFolder,
    renameFolder,
    moveFolder,
    moveBoard,
    deleteFolder,
  } = useFunnelStore.getState();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [editingFolderId, setEditingFolderId] = useState<string | null>(null);
  const [menuFor, setMenuFor] = useState<HomeDragItem | null>(null);
  /** Item sendo arrastado (o dataTransfer não dá pra ler durante o arraste). */
  const dragRef = useRef<HomeDragItem | null>(null);

  const folders = liveFolders(allFolders);
  // Pasta apagada (aqui ou em outro navegador) enquanto aberta: volta pra raiz.
  const folderId = effectiveFolderId(requestedFolderId, allFolders);
  const path = folderPath(folderId, allFolders);
  /** Pasta onde cada funil aparece de fato. */
  const boardFolder = (b: (typeof boards)[number]) => effectiveFolderId(b.folderId, allFolders);

  const childFolders = folders
    .filter((f) => f.parentId === folderId)
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  const sorted = boards
    .filter((b) => boardFolder(b) === folderId)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  /** Funis dentro da pasta, contando as subpastas. */
  const boardsInside = (id: string) => {
    const ids = folderWithDescendants(id, folders);
    return boards.filter((b) => {
      const where = boardFolder(b);
      return where !== null && ids.has(where);
    });
  };

  const canDrop = (target: string | null) => {
    const item = dragRef.current;
    if (!item) return false;
    if (item.kind === "folder") {
      if (target && folderWithDescendants(item.id, useFunnelStore.getState().folders).has(target)) {
        return false;
      }
      const f = useFunnelStore.getState().folders.find((x) => x.id === item.id);
      return (f?.parentId ?? null) !== target;
    }
    const b = useFunnelStore.getState().boards.find((x) => x.id === item.id);
    return effectiveFolderId(b?.folderId, useFunnelStore.getState().folders) !== target;
  };

  const moveItem = (item: HomeDragItem, target: string | null) => {
    if (item.kind === "folder") moveFolder(item.id, target);
    else moveBoard(item.id, target);
  };

  const onDropItem = (target: string | null) => {
    const item = dragRef.current;
    dragRef.current = null;
    if (item) moveItem(item, target);
  };

  const startDrag = (item: HomeDragItem) => (e: DragEvent) => {
    dragRef.current = item;
    setMenuFor(null);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData(HOME_DRAG_MIME, JSON.stringify(item));
  };
  const endDrag = () => {
    dragRef.current = null;
  };

  const menu = (item: HomeDragItem, currentParent: string | null) =>
    menuFor && menuFor.kind === item.kind && menuFor.id === item.id ? (
      <MoveMenu
        item={item}
        folders={folders}
        currentParent={currentParent}
        onClose={() => setMenuFor(null)}
        onPick={(target) => {
          setMenuFor(null);
          moveItem(item, target);
        }}
      />
    ) : null;

  function handleDeleteFolder(id: string, name: string) {
    const inside = boardsInside(id).length;
    const subfolders = folderWithDescendants(id, folders).size - 1;
    const what = [
      inside > 0 ? `${inside} ${inside === 1 ? "funil" : "funis"}` : null,
      subfolders > 0 ? `${subfolders} ${subfolders === 1 ? "subpasta" : "subpastas"}` : null,
    ].filter(Boolean);
    const message =
      what.length > 0
        ? `Excluir a pasta "${name}" com ${what.join(" e ")}? Os funis são apagados de vez, aqui e no servidor. Não dá pra desfazer.`
        : `Excluir a pasta vazia "${name}"?`;
    if (confirm(message)) deleteFolder(id);
  }

  async function handleImport(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      importBoard(await readJsonFile(file), folderId);
      onOpen(useFunnelStore.getState().currentBoardId);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Falha ao importar.");
    }
  }

  return (
    <div className="home">
      <header className="home__header">
        <span className="toolbar__brand">Funnely</span>
        <span className="toolbar__spacer" />

        <CloudStatusButton cloud={cloud} />

        {folderSync.status !== "unsupported" && folderSync.isDesktop && (
          <span className="toolbar__btn" title={`Sincronizado com ${folderSync.folderName}`}>
            <FolderCheck size={14} />
            Agente conectado
          </span>
        )}
        {folderSync.status !== "unsupported" && !folderSync.isDesktop && (
          <button
            type="button"
            className="toolbar__btn"
            title={
              folderSync.status === "connected"
                ? `Sincronizado com "${folderSync.folderName}". Clique pra desconectar.`
                : folderSync.status === "needs-permission"
                  ? "Perdeu a permissão da pasta — clique pra reconectar."
                  : "Conectar uma pasta em disco pra um agente (via MCP) criar/editar funil aqui."
            }
            onClick={() => {
              if (folderSync.status === "connected") {
                if (confirm(`Desconectar de "${folderSync.folderName}"?`)) void folderSync.disconnect();
              } else if (folderSync.status === "needs-permission") {
                void folderSync.reconnect();
              } else {
                void folderSync.connect();
              }
            }}
          >
            {folderSync.status === "connected" ? (
              <FolderCheck size={14} />
            ) : folderSync.status === "needs-permission" ? (
              <FolderCog size={14} />
            ) : (
              <FolderSync size={14} />
            )}
            {folderSync.status === "connected" ? folderSync.folderName : "Conectar agente"}
          </button>
        )}

        <input ref={fileInputRef} type="file" accept="application/json" hidden onChange={handleImport} />
        <button type="button" className="toolbar__btn" onClick={() => fileInputRef.current?.click()}>
          <Upload size={14} /> Importar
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

      <div className="home__body">
        {path.length > 0 && (
          <Breadcrumbs
            path={path}
            canDrop={canDrop}
            onDropItem={onDropItem}
            onNavigate={(id) => {
              setMenuFor(null);
              onFolderChange(id);
            }}
          />
        )}
        <div className="home__grid">
          <button
            type="button"
            className="home__card home__card--new"
            onClick={() => {
              createBoard("Funil sem título", folderId);
              onOpen(useFunnelStore.getState().currentBoardId);
            }}
          >
            <Plus size={22} />
            Novo funil
          </button>

          <button
            type="button"
            className="home__card home__card--new"
            onClick={() => setEditingFolderId(createFolder("Nova pasta", folderId))}
          >
            <FolderPlus size={22} />
            {folderId ? "Nova subpasta" : "Nova pasta"}
          </button>

          {childFolders.map((f) => (
            <FolderCard
              key={f.id}
              folder={f}
              boardCount={boardsInside(f.id).length}
              folderCount={folders.filter((x) => x.parentId === f.id).length}
              editing={editingFolderId === f.id}
              menu={menu({ kind: "folder", id: f.id }, f.parentId)}
              canDrop={canDrop}
              onDropItem={onDropItem}
              onOpen={() => {
                setMenuFor(null);
                onFolderChange(f.id);
              }}
              onRename={(name) => {
                setEditingFolderId(null);
                if (name !== null) renameFolder(f.id, name);
              }}
              onStartRename={() => setEditingFolderId(f.id)}
              onOpenMenu={() => setMenuFor({ kind: "folder", id: f.id })}
              onDelete={() => handleDeleteFolder(f.id, f.name)}
              onDragStart={startDrag({ kind: "folder", id: f.id })}
              onDragEnd={endDrag}
            />
          ))}

          {sorted.map((b) => (
            <div
              key={b.id}
              className={`home__card${menuFor?.kind === "board" && menuFor.id === b.id ? " home__card--menu" : ""}`}
              role="button"
              tabIndex={0}
              draggable
              onDragStart={startDrag({ kind: "board", id: b.id })}
              onDragEnd={endDrag}
              onClick={() => onOpen(b.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onOpen(b.id);
                }
              }}
            >
              <div className="home__card-actions">
                <button
                  type="button"
                  title="Duplicar"
                  onClick={(e) => {
                    e.stopPropagation();
                    duplicateBoard(b.id);
                  }}
                >
                  <Copy size={13} />
                </button>
                <button
                  type="button"
                  title="Mover para"
                  onClick={(e) => {
                    e.stopPropagation();
                    setMenuFor({ kind: "board", id: b.id });
                  }}
                >
                  <FolderInput size={13} />
                </button>
                <button
                  type="button"
                  title="Excluir"
                  disabled={boards.length <= 1}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (confirm(`Excluir "${b.name}"? Não dá pra desfazer.`)) deleteBoard(b.id);
                  }}
                >
                  <Trash2 size={13} />
                </button>
              </div>
              {menu({ kind: "board", id: b.id }, boardFolder(b))}
              <div className="home__card-name">{b.name}</div>
              <div className="home__card-meta">
                {b.nodes.filter(isStep).length}{" "}
                {b.nodes.filter(isStep).length === 1 ? "etapa" : "etapas"} · atualizado{" "}
                {relativeTime(b.updatedAt)}
              </div>
            </div>
          ))}
        </div>
        {folderId && childFolders.length === 0 && sorted.length === 0 && (
          <p className="home__empty">Pasta vazia. Crie um funil aqui ou arraste um funil até esta pasta no caminho acima.</p>
        )}
      </div>
    </div>
  );
}
