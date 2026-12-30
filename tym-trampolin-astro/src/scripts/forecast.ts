import { studyState } from "./study-state";
import { conclusion, municipal, numbers, panel, prediction, regional, years } from "../data/rolling-forecast";

export function mountForecast(){
  const root=document.querySelector<HTMLElement>(".research[data-locale]");
  if(!root)return;
  const cs=root.dataset.locale==="cs";
  const locale=cs?"cs":"en";
  const graph=root.querySelector<HTMLElement>("#compare")!;
  const inputs=[...graph.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')];
  const options=Array.from({length:8},(_,mask)=>years.filter((_,i)=>mask&(1<<i)).join("-")||"none");
  const period=studyState(graph,{years:options});
  const readYears=()=>{
    const chosen=period.read().get("years")?.split("-") || years.map(String);
    inputs.forEach(box=>box.checked=chosen.includes(box.value));
    paintYears(false);
  };
  function paintYears(save:boolean) {
    const chosen=inputs.filter(box=>box.checked).map(box=>Number(box.value));
    const selected=municipal.filter(row=>chosen.includes(row.year));
    const result=conclusion(locale,selected);
    graph.querySelectorAll<HTMLElement>(".pair").forEach(row=>{
      const excluded=!chosen.includes(Number(row.dataset.year));
      row.classList.toggle("excluded",excluded);
      row.querySelector<HTMLElement>("[data-excluded]")!.hidden=!excluded;
    });
    graph.querySelector<HTMLElement>("[data-period]")!.textContent=chosen.length?" · "+chosen.join(", "):"";
    for(const key of ["last","average","sample","result"] as const){
      graph.querySelector<HTMLElement>("[data-"+key+"]")!.textContent=result[key];
    }
    if(save)period.save({years:chosen.join("-")||"none"});
  }
  readYears();
  graph.querySelector("fieldset")!.hidden=false;
  graph.addEventListener("change",()=>paintYears(true));

  const trace=root.querySelector<HTMLElement>("#trace")!;
  const place=trace.querySelector("select")!;
  const radio=[...trace.querySelectorAll<HTMLInputElement>('input[type="radio"]')];
  const point=studyState(trace,{place:Object.keys(panel),target:years.map(String)});
  const {change,thirds,expression}=numbers(locale);
  const formula=trace.querySelectorAll<HTMLElement>("[data-formula]");
  const errors=trace.querySelectorAll<HTMLElement>("[data-error]");
  function readPoint(){
    const settings=point.read();
    place.value=settings.get("place")||regional;
    const year=settings.get("target")||String(years[0]);
    radio.forEach(box=>box.checked=box.value===year);
    paintPoint(false);
  }
  function paintPoint(save:boolean) {
    const target=radio.find(box=>box.checked)!.value;
    const data=panel[place.value];
    const record=prediction(data.net,Number(target));
    trace.querySelector<HTMLElement>("[data-place]")!.textContent=data.name+" · "+target;
    trace.querySelectorAll(".window li").forEach((item,i)=>{
      const gap=record.year-(2020+i);
      const used=gap>0&&gap<=3;
      item.classList.toggle("used",used);
      item.classList.toggle("target",gap===0);
      item.querySelector("b")!.textContent=change(data.net[i]);
      item.querySelector("small")!.textContent=used?(cs?"Vstup":"Input"):
        gap===0?(cs?"Skutečnost":"Observed"):gap>0?(cs?"Dříve":"Earlier"):(cs?"Později":"Later");
    });
    formula[0].textContent=thirds(record.previous);
    formula[1].textContent="("+expression(record.past)+") ÷ 3 = "+thirds(record.mean);
    errors[0].textContent=thirds(record.aePrevious);
    errors[1].textContent=thirds(record.aeMean);
    if(save)point.save({place:place.value,target});
  }
  readPoint();
  trace.querySelector<HTMLElement>(".controls")!.hidden=false;
  trace.addEventListener("change",()=>paintPoint(true));
  for(const event of ["popstate","pageshow"])window.addEventListener(event,()=>{readYears();readPoint()});
}
