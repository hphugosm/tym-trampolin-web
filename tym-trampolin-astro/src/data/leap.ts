// The preloader and <picture> must agree on the artboard width or a browser
// can fetch both files when only one will be painted.
export const leap = {
  sizes: "(max-width: 760px) min(57vw, 308px), (max-width: 1700px) 32vw, 550px",
  avif: "/media/portfolio/responsive/leap-460.avif 460w, /media/portfolio/responsive/leap-920.avif 920w",
  webp: "/media/portfolio/leap-460.webp 460w, /media/portfolio/leap-920.webp 920w",
};
