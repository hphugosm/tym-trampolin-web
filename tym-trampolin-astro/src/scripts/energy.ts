type Observation = {value:string; comparison:string; coverage:string; fill:string};
type Explorer = {
  data: {name:string; layers:Observation[]}[];
  layers: {title:string; unit:string; description:string; label:string}[];
  domains:string[][];
};

export function initEnergy(root: HTMLElement) {
  const { data, layers, domains } = JSON.parse(root.dataset.energy!) as Explorer;
  const selector = root.querySelector<HTMLSelectElement>("#area-choice")!;
  const buttons = root.querySelectorAll<HTMLButtonElement>(".metric-controls button");
  const paths = root.querySelectorAll<SVGPathElement>("[data-area]");
  const outline = root.querySelector<SVGPathElement>(".chosen")!;
  let layer = 0;
  const write = (name:string, value:string) => {
    root.querySelector(`[data-${name}]`)!.textContent = value;
  };
  function render() {
    const current = Number(selector.value);
    const area = data[current];
    const value = area.layers[layer];
    const metric = layers[layer];
    buttons.forEach((b,i) => b.setAttribute("aria-pressed", String(i === layer)));
    paths.forEach((path,i) => {
      const row = data[i+1];
      path.setAttribute("fill",row.layers[layer].fill);
      path.querySelector("title")!.textContent = row.name+" · "+row.layers[layer].value+" "+metric.unit;
    });
    outline.setAttribute("d", current ? paths[current-1].getAttribute("d")! : "");
    write("result-name",area.name+" · "+metric.title);
    write("number",value.value);
    write("unit",metric.unit);
    write("measure",metric.description);
    write("comparison",value.comparison);
    root.querySelector<HTMLElement>("[data-mpo]")!.hidden = layer!==2;
    write("coverage",value.coverage);
    write("period",metric.label);
    write("min",domains[layer][0]);
    write("max",domains[layer][1]);
  }
  root.dataset.ready = "true";
  root.querySelector<HTMLElement>(".select-box")!.hidden = false;
  root.querySelector<HTMLElement>(".map-guide")!.hidden = false;
  selector.disabled = false;
  selector.addEventListener("change",render);
  buttons.forEach((b,i)=>b.addEventListener("click",()=>{ layer=i; render(); }));
  paths.forEach(path=>path.addEventListener("click",()=>{ selector.value=path.dataset.area!; render(); }));
  root.querySelector<HTMLElement>(".metric-controls")!.hidden = false;
  render();
}
