// Match the preload to the picture on first paint.
const density = (format: string) => [400, 640, 760, 880, 1280, 1760]
  .map(width => `/media/portfolio/responsive/island-${width}.${format} ${width}w`).join(", ");
export const island = {
  sizes: "(max-width: 760px) min(90vw, 540px), (max-width: 1690px) 50vw, 846px",
  avif: density("avif"),
  webp: density("webp"),
};
