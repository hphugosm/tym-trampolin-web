/** App screenshots are inset in their frame. Keep the preload and <picture>
 * dimensions identical, leaving the full capture for zoom and older clients. */
export const atlasImage = {
  sizes: "(max-width: 760px) 80vw, (min-width: 1690px) 646px, 38vw",
  avif: [480,760,1160].map(w=>`/media/portfolio/responsive/atlas-solar-${w}.avif ${w}w`).join(", "),
};
