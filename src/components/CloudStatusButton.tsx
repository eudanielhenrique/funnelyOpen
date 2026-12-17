import { CloudAlert, CloudCheck, CloudOff, CloudUpload, type LucideIcon } from "lucide-react";
import type { CloudStatus, useCloudSync } from "../hooks/useCloudSync";

const VIEW: Record<CloudStatus, { icon: LucideIcon; label: string; title: string }> = {
  checking: {
    icon: CloudUpload,
    label: "Conectando…",
    title: "Procurando o servidor do site.",
  },
  local: {
    icon: CloudOff,
    label: "Só neste navegador",
    title:
      "O servidor de funis está desligado (falta senha e chave na Vercel, ou é o modo de desenvolvimento). Os funis ficam só neste navegador.",
  },
  unauthorized: {
    icon: CloudOff,
    label: "Sem acesso ao servidor",
    title: "A senha do site não chegou na API. Recarregue a página e entre de novo. Clique pra tentar de novo.",
  },
  syncing: {
    icon: CloudUpload,
    label: "Salvando…",
    title: "Salvando no servidor.",
  },
  synced: {
    icon: CloudCheck,
    label: "Salvo no servidor",
    title: "Funis guardados no servidor do site. Clique pra conferir agora se tem novidade.",
  },
  error: {
    icon: CloudAlert,
    label: "Erro ao salvar",
    title: "Não deu pra salvar no servidor. Seus funis continuam neste navegador. Clique pra tentar de novo.",
  },
};

export function CloudStatusButton({
  cloud,
  compact = false,
}: {
  cloud: ReturnType<typeof useCloudSync>;
  compact?: boolean;
}) {
  const view = VIEW[cloud.status];
  const Icon = view.icon;
  const when = cloud.lastSyncedAt?.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  const title = [
    view.title,
    cloud.status === "synced" && when ? `Última vez às ${when}.` : null,
    cloud.status === "error" && cloud.error ? cloud.error : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type="button"
      className={`toolbar__btn cloud-status cloud-status--${cloud.status}`}
      title={title}
      aria-label={view.label}
      disabled={cloud.status === "checking" || cloud.status === "syncing"}
      onClick={() => void cloud.syncNow()}
    >
      <Icon size={14} />
      {!compact && view.label}
    </button>
  );
}
