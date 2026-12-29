// An oblique projection of a deformable square grid. The same geometry
// supplies the first server-rendered frame and the optional interactive study.
export function fieldPath(mode: number, x0 = 0, y0 = 0, pulse = 0): string {
  const count = 24;
  const point = (a: number, b: number) => {
    const x = (a / count - .5) * 2;
    const y = (b / count - .5) * 2;
    const r = Math.hypot(x - x0, y - y0);
    const z = [
      124 * Math.exp(-3.2 * (x*x + y*y)) - 34 * Math.cos(x*2.7 + .25) * y,
      60 * Math.sin(x * 4 + 1.1) * Math.cos(y * 2.8 - .55),
      74 * (x*x - y*y) + 32 * Math.sin((x+y) * 3),
    ][mode] + pulse * Math.cos(7*r) * Math.exp(-2.2 * r);
    const sx = 347 + x * 257 - y * 78 + x*y*17;
    const sy = 386 + x * -55 + y * 80 + z;
    return [Math.round(sx), Math.round(sy)];
  };
  const path: string[] = [];
  for (let n = 0; n <= count; n++) {
    for (const axis of [0,1]) {
      const row = (i: number) => axis ? point(i,n) : point(n,i);
      const points = Array.from({ length: 13 }, (_, i) => row(i*2));
      path.push("M"+points[0].join(" ")+"Q");
      for (let i = 1; i < points.length - 1; i++) {
        const [x,y] = points[i];
        const [u,v] = points[i+1];
        path.push(`${x} ${y} ${Math.round((x+u)/2)} ${Math.round((y+v)/2)} `);
      }
      path.push("T"+points[12].join(" "));
    }
  }
  return path.join("");
}
