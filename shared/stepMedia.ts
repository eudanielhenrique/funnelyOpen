// Imagem e página ao vivo dentro de uma etapa. Usado pelo app e pelos MCPs.
// Sem import relativo (ver CLAUDE.md: Vite, Node puro e Vercel pedem extensões diferentes).

/** Endereço aceito como imagem de etapa: do próprio site (/imagens/..., /api/images/...) ou https. */
export function isStepImageSrc(value: string | undefined | null): value is string {
  return typeof value === "string" && /^(\/(?!\/)\S+|https:\/\/\S+)$/i.test(value.trim());
}

/** Só https abre ao vivo dentro do canvas. */
export function isLiveUrl(value: string | undefined | null): value is string {
  return typeof value === "string" && /^https:\/\/\S+$/i.test(value.trim());
}
