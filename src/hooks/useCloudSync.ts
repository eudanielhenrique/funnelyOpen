import { useCallback, useEffect, useRef, useState } from "react";
import { useFunnelStore } from "../store/funnelStore";
import type { FunnelBoard } from "../types/funnel";
import {
  deleteCloudBoard,
  getCloudBoard,
  getCloudFolders,
  listCloud,
  putCloudBoard,
  putCloudFolders,
} from "../lib/cloudApi";
import { mergeFolders, type BoardFolder } from "../../shared/boardFolders";
import { planSync, stripTransient } from "../lib/cloudSync";

/**
 * checking: primeira consulta. local: o site não tem API ligada (sem senha e
 * chave na Vercel, ou rodando com `npm run dev`). unauthorized: a senha do site
 * não chegou na API. synced/syncing/error: salvando no servidor.
 */
export type CloudStatus = "checking" | "local" | "unauthorized" | "syncing" | "synced" | "error";

/** Espera depois da última edição antes de salvar: cada salvamento é uma operação paga no Blob. */
const PUSH_DEBOUNCE_MS = 5000;
/** Ao voltar pra aba, só consulta o servidor de novo se a última consulta tiver mais que isso. */
const FOCUS_RESYNC_MS = 30_000;

/**
 * Guarda os funis no servidor do site (Vercel Blob, via /api/boards), pra eles
 * existirem fora deste navegador e uma LLM ler pelo link em Markdown ou pelo
 * MCP remoto. O localStorage continua sendo a cópia de trabalho: sem servidor,
 * o app funciona igual a antes.
 */
export function useCloudSync() {
  const [status, setStatus] = useState<CloudStatus>("checking");
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);

  const enabledRef = useRef(false);
  /** updatedAt que o servidor tem de cada funil, até onde a gente sabe nesta sessão. */
  const knownRef = useRef<Map<string, string>>(new Map());
  /** Lista de pastas como o servidor tem, até onde a gente sabe (JSON, pra comparar). */
  const foldersKnownRef = useRef<string | null>(null);
  const timerRef = useRef<number | undefined>(undefined);
  const chainRef = useRef<Promise<void>>(Promise.resolve());
  const lastCheckRef = useRef(0);

  /** Roda uma tarefa de rede por vez, na ordem em que foi pedida. */
  const enqueue = useCallback((task: () => Promise<void>) => {
    const next = chainRef.current.then(task, task);
    chainRef.current = next.catch(() => undefined);
    return next;
  }, []);

  const fail = useCallback((err: unknown) => {
    setError(err instanceof Error ? err.message : "Falha ao falar com o servidor.");
    setStatus("error");
  }, []);

  const done = useCallback(() => {
    setError(null);
    setLastSyncedAt(new Date());
    setStatus("synced");
  }, []);

  /** Manda o que mudou aqui e apaga lá o que foi apagado aqui nesta sessão. */
  const pushChanges = useCallback(
    async (keepalive = false) => {
      const boards = useFunnelStore.getState().boards;
      const known = knownRef.current;
      const localIds = new Set(boards.map((b) => b.id));

      for (const id of [...known.keys()]) {
        if (localIds.has(id)) continue;
        await deleteCloudBoard(id);
        known.delete(id);
      }
      for (const b of boards) {
        if (known.get(b.id) === b.updatedAt) continue;
        await putCloudBoard(stripTransient(b), keepalive);
        known.set(b.id, b.updatedAt);
      }

      const folders = useFunnelStore.getState().folders;
      if (JSON.stringify(folders) !== foldersKnownRef.current) {
        const merged = await putCloudFolders(folders, keepalive);
        foldersKnownRef.current = JSON.stringify(merged);
        // Junta de novo com o daqui: pasta mexida enquanto a resposta vinha
        // não pode voltar ao estado antigo.
        applyFolders(mergeFolders(useFunnelStore.getState().folders, merged));
      }
    },
    [],
  );

  const sync = useCallback(
    () =>
      enqueue(async () => {
        window.clearTimeout(timerRef.current);
        lastCheckRef.current = Date.now();
        setStatus((s) => (s === "checking" ? s : "syncing"));
        try {
          const probe = await listCloud();
          if (probe.kind === "off") {
            enabledRef.current = false;
            setStatus(probe.reason === "unauthorized" ? "unauthorized" : "local");
            return;
          }
          enabledRef.current = true;
          const known = knownRef.current;
          const local = useFunnelStore.getState().boards;
          const plan = planSync(local, probe.boards, probe.deleted);
          for (const r of plan.inSync) known.set(r.id, r.updatedAt);

          const pulled = (await Promise.all(plan.pull.map(getCloudBoard))).filter(
            (b): b is FunnelBoard => b !== null,
          );
          for (const b of pulled) known.set(b.id, b.updatedAt);
          for (const id of plan.removeLocal) known.delete(id);

          if (pulled.length > 0 || plan.removeLocal.length > 0) {
            applyRemote(pulled, plan.removeLocal);
          }
          // Pastas: junta as do servidor com as daqui; o que mudou aqui sobe
          // no pushChanges logo abaixo.
          const remoteFolders = await getCloudFolders();
          if (remoteFolders) {
            foldersKnownRef.current = JSON.stringify(remoteFolders);
            applyFolders(mergeFolders(useFunnelStore.getState().folders, remoteFolders));
          }
          await pushChanges();
          done();
        } catch (err) {
          fail(err);
        }
      }),
    [enqueue, pushChanges, done, fail],
  );

  const flush = useCallback(
    (keepalive = false) => {
      window.clearTimeout(timerRef.current);
      timerRef.current = undefined;
      if (!enabledRef.current) return Promise.resolve();
      return enqueue(async () => {
        setStatus("syncing");
        try {
          await pushChanges(keepalive);
          done();
        } catch (err) {
          fail(err);
        }
      });
    },
    [enqueue, pushChanges, done, fail],
  );

  // Primeira consulta ao abrir o app.
  useEffect(() => {
    void sync();
  }, [sync]);

  // Toda edição agenda um salvamento; várias edições seguidas viram um só.
  useEffect(
    () =>
      useFunnelStore.subscribe((s, prev) => {
        if (!enabledRef.current) return;
        if (s.boards === prev.boards && s.folders === prev.folders) return;
        window.clearTimeout(timerRef.current);
        timerRef.current = window.setTimeout(() => void flush(), PUSH_DEBOUNCE_MS);
      }),
    [flush],
  );

  // Voltou pra aba: salva o pendente e confere se um agente mexeu em algo.
  // Saindo da página: tenta salvar o pendente (o localStorage guarda de todo jeito).
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        if (timerRef.current !== undefined) void flush(true);
        return;
      }
      if (Date.now() - lastCheckRef.current > FOCUS_RESYNC_MS) void sync();
    };
    const onPageHide = () => {
      if (timerRef.current !== undefined) void flush(true);
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onPageHide);
    };
  }, [flush, sync]);

  return { status, lastSyncedAt, error, syncNow: sync };
}

/** Adota a lista de pastas juntada, se ela mudou algo. */
function applyFolders(folders: BoardFolder[]) {
  const current = useFunnelStore.getState().folders;
  if (JSON.stringify(current) === JSON.stringify(folders)) return;
  useFunnelStore.setState({ folders });
}

/** Põe na store o que veio do servidor, sem virar passo de desfazer. */
function applyRemote(pulled: FunnelBoard[], removeIds: string[]) {
  const temporal = useFunnelStore.temporal.getState();
  temporal.pause();
  useFunnelStore.setState((s) => {
    const byId = new Map(s.boards.map((b) => [b.id, b]));
    for (const remote of pulled) {
      const local = byId.get(remote.id);
      // Editado aqui enquanto baixava: fica o daqui, que sobe no próximo salvamento.
      if (!local || remote.updatedAt > local.updatedAt) byId.set(remote.id, remote);
    }
    const remove = new Set(removeIds);
    const remaining = [...byId.values()].filter((b) => !remove.has(b.id));
    // Nunca fica sem nenhum funil: se a lápide levaria o último, ele fica.
    const boards = remaining.length > 0 ? remaining : [...byId.values()];
    const currentBoardId = boards.some((b) => b.id === s.currentBoardId)
      ? s.currentBoardId
      : boards[0]!.id;
    return { boards, currentBoardId };
  });
  temporal.resume();
}
