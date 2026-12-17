/** Primeira linha da nota com o endereço de uma imagem (do próprio site ou https). */
const IMAGE_LINE = /^(?:\/(?!\/)|https:\/\/)\S+\.(?:png|jpe?g|webp|gif|svg)$/i;

export interface NoteImage {
  src: string;
  /** O que vem depois da primeira linha vira legenda. */
  caption: string;
}

/** Nota que começa com o endereço de uma imagem mostra a imagem; sem isso, é nota de texto (null). */
export function noteImage(text: string): NoteImage | null {
  const [first = "", ...rest] = text.trim().split("\n");
  const src = first.trim();
  return IMAGE_LINE.test(src) ? { src, caption: rest.join("\n").trim() } : null;
}
