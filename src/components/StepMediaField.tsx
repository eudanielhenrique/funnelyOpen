import { ImagePlus, X } from "lucide-react";
import { useRef, useState } from "react";
import { isLiveUrl } from "../../shared/stepMedia";
import { isImageFile, prepareImage, uploadImage } from "../lib/imageUpload";
import { useFunnelStore } from "../store/funnelStore";
import type { StepNode } from "../types/funnel";

/**
 * Imagem da etapa (aparece no lugar do ícone) e, em página, a opção de mostrar
 * o site ao vivo dentro do mockup. Também dá pra selecionar a etapa e colar um
 * print com Ctrl+V.
 */
export function StepMediaField({ node }: { node: StepNode }) {
  const updateNodeData = useFunnelStore((s) => s.updateNodeData);
  const fileRef = useRef<HTMLInputElement>(null);
  const [sending, setSending] = useState(false);
  const isPage = node.data.category === "page";
  const canLive = isLiveUrl(node.data.url);

  async function send(file: File) {
    if (!isImageFile(file)) {
      alert("Só PNG, JPG, WebP ou GIF.");
      return;
    }
    setSending(true);
    try {
      const path = await uploadImage(await prepareImage(file));
      updateNodeData(node.id, { image: path });
    } catch (err) {
      alert(err instanceof Error ? err.message : "Falha ao enviar a imagem.");
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <div className="inspector__field">
        <label htmlFor="node-image">Imagem no lugar do ícone</label>
        <div className="inspector__row">
          <input
            id="node-image"
            className="inspector__grow"
            placeholder="/api/images/... ou https://..."
            value={node.data.image ?? ""}
            onChange={(e) => updateNodeData(node.id, { image: e.target.value || undefined })}
          />
          {node.data.image && (
            <button
              type="button"
              className="inspector__align-btn"
              title="Tirar a imagem"
              aria-label="Tirar a imagem"
              onClick={() => updateNodeData(node.id, { image: undefined })}
            >
              <X size={15} />
            </button>
          )}
        </div>
        <button
          type="button"
          className="inspector__align-btn inspector__align-btn--wide inspector__full inspector__gap"
          disabled={sending}
          onClick={() => fileRef.current?.click()}
        >
          <ImagePlus size={16} />
          {sending ? "Enviando…" : "Enviar imagem"}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) void send(file);
          }}
        />
        <p className="inspector__hint">Ou selecione a etapa no canvas e cole um print com Ctrl+V.</p>
      </div>

      {isPage && (
        <div className="inspector__field">
          <label className="inspector__check">
            <input
              type="checkbox"
              checked={Boolean(node.data.live)}
              disabled={!canLive && !node.data.live}
              onChange={(e) => updateNodeData(node.id, { live: e.target.checked || undefined })}
            />
            Mostrar a página ao vivo
          </label>
          <p className="inspector__hint">
            {canLive
              ? "Abre o Link de verdade dentro do mockup. Cada abertura do funil conta como visita no site, e alguns sites não deixam abrir dentro de outra página."
              : "Preencha o Link com um endereço https para mostrar a página ao vivo."}
          </p>
        </div>
      )}
    </>
  );
}
