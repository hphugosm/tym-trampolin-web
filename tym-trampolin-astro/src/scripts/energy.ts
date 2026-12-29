import { studyState } from "./study-state";
type Observation = {value:string; comparison:string; coverage:string; fill:string; formula:string};
type Explorer = {
  metrics:string[];
  data: {name:string; id:string; layers:Observation[]}[];
  layers: {title:string; unit:string; description:string; label:string}[];
  domains:string[][];
};

export function initEnergy(root: HTMLElement) {
  const { data, layers, domains, metrics } = JSON.parse(root.dataset.energy!) as Explorer;
  const selector = root.querySelector<HTMLSelectElement>("#area-choice")!;
  const buttons = root.querySelectorAll<HTMLButtonElement>(".metric-controls button");
  const paths = root.querySelectorAll<SVGPathElement>("[data-area]");
  const outline = root.querySelector<SVGPathElement>(".chosen")!;
  const definition=root.querySelector<HTMLElement>(".normalise")!;
  const population=definition.querySelectorAll("button");
  const leaders=root.querySelector<HTMLElement>(".leaders")!;
  const places=leaders.querySelectorAll<HTMLButtonElement>("[data-place]");
  const formula=root.querySelector<HTMLElement>("[data-formula]")!;
  const state=studyState(root,{metric:metrics,area:data.map(area=>area.id),population:["known","all"]});
  const initial=selector.querySelector<HTMLOptionElement>("option[selected]")!.value;
  let layer = 0;
  let denominator = 0;
  const write = (name:string, value:string) => {
    root.querySelector(`[data-${name}]`)!.textContent = value;
  };
  function render(save=true) {
    const current = Number(selector.value);
    const area = data[current];
    const value = area.layers[layer];
    const metric = layers[layer];
    const perPerson=layer>=3;
    const metricIndex=Math.min(3,layer);
    buttons.forEach((b,i) => b.setAttribute("aria-pressed", String(i === metricIndex)));
    definition.hidden=leaders.hidden=formula.hidden=!perPerson;
    population.forEach((b,i)=>b.setAttribute("aria-pressed",String(i===denominator)));
    places.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.place===area.id)));
    leaders.querySelectorAll("ol").forEach((list,i)=>list.hidden=i!==denominator);
    formula.textContent=value.formula;
    paths.forEach((path,i) => {
      const row = data[i+1];
      path.setAttribute("fill",row.layers[layer].fill);
      path.querySelector("title")!.textContent = row.name+" · "+row.layers[layer].value+" "+metric.unit;
    });
    outline.setAttribute("d", current ? paths[current-1].getAttribute("d")! : "");
    root.querySelector(".outline")!.setAttribute("d",outline.getAttribute("d")!);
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
    if(save) {
      const choice: Record<string,string>={metric:metrics[metricIndex],area:area.id};
      if(perPerson)choice.population=denominator?"all":"known";
      state.save(choice);
    }
  }
  function restore() {
    const params=state.read();
    const region=data.findIndex(row=>row.id===params.get("area"));
    selector.value=region<0?initial:String(region);
    const active=metrics.indexOf(params.get("metric")??metrics[0]);
    denominator=params.get("population")==="all"?1:0;
    layer=active===3?3+denominator:active;
    render(false);
  }
  root.dataset.ready = "true";
  root.querySelector<HTMLElement>(".select-box")!.hidden = false;
  root.querySelector<HTMLElement>(".map-guide")!.hidden = false;
  selector.disabled = false;
  selector.addEventListener("change",()=>render());
  window.addEventListener("popstate",restore);
  buttons.forEach((b,i)=>b.addEventListener("click",()=>{ layer=i===3?3+denominator:i; render(); }));
  population.forEach((b,i)=>b.addEventListener("click",()=>{denominator=i;layer=3+i;render();}));
  places.forEach(b=>b.addEventListener("click",()=>{
    selector.value=String(data.findIndex(area=>area.id===b.dataset.place));
    render();
  }));
  paths.forEach(path=>path.addEventListener("click",()=>{ selector.value=path.dataset.area!; render(); }));
  root.querySelector<HTMLElement>(".metric-controls")!.hidden = false;
  restore();
}
