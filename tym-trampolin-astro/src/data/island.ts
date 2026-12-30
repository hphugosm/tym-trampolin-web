// Fallback for browsers without automatic sizing on lazy-loaded images.
const density = (format: string) => [400, 640, 760, 880, 1280, 1760]
  .map(width => `/media/portfolio/responsive/island-${width}.${format} ${width}w`).join(", ");
export const island = {
  sizes: "(max-width: 760px) min(90vw, 540px), (max-width: 1690px) 53vw, 915px",
  avif: density("avif"),
  webp: density("webp"),
};
