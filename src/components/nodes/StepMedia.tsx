// Imagem dentro da etapa: o print da página no mockup de navegador, ou o site
// ao vivo (iframe), e a imagem no topo do cartão nas outras categorias.

/** Largura do navegador com conteúdo (o mockup sem conteúdo segue com 168 px). */
const WINDOW_W = 320;
/** O site ao vivo é desenhado em tamanho de notebook e reduzido pra caber. */
const LIVE_W = 1280;
const LIVE_H = 800;
const LIVE_SCALE = WINDOW_W / LIVE_W;

function host(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return "";
  }
}

function BrowserBar({ address }: { address?: string | undefined }) {
  return (
    <div className="page-window__bar">
      <span className="page-thumb__dot" style={{ background: "#f04f4f" }} />
      <span className="page-thumb__dot" style={{ background: "#f0ad4f" }} />
      <span className="page-thumb__dot" style={{ background: "#4fbf5f" }} />
      {address && <span className="page-window__address">{address}</span>}
    </div>
  );
}

/** Mockup de navegador com o print da página ou o site ao vivo. */
export function PageWindow({
  image,
  liveUrl,
  label,
}: {
  image?: string | undefined;
  liveUrl?: string | undefined;
  label: string;
}) {
  return (
    <div className="page-window" style={{ width: WINDOW_W }}>
      <BrowserBar address={liveUrl ? host(liveUrl) : undefined} />
      {liveUrl ? (
        <div className="page-window__live" style={{ height: LIVE_H * LIVE_SCALE }}>
          {/* Sem clique: o canvas continua arrastando por cima. sandbox sem top-navigation:
              a página não consegue tirar o Funnely da aba. */}
          <iframe
            src={liveUrl}
            title={label}
            loading="lazy"
            referrerPolicy="no-referrer"
            sandbox="allow-scripts allow-same-origin allow-forms"
            tabIndex={-1}
            style={{ width: LIVE_W, height: LIVE_H, transform: `scale(${LIVE_SCALE})` }}
          />
        </div>
      ) : (
        <img className="page-window__img" src={image} alt={label} draggable={false} />
      )}
    </div>
  );
}

/** Imagem no topo do cartão (anúncio, mensagem, e-mail...). */
export function StepImage({ src, label }: { src: string; label: string }) {
  return <img className="step-node__media" src={src} alt={label} draggable={false} />;
}
