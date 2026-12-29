import { editions, firstPair, leg, profile, stops } from "../data/itinerary";
import type { Edition } from "../data/itinerary";
import { studyState } from "./study-state";

export function mountFlight(){
  const root=document.querySelector<HTMLElement>(".flight[data-locale]");
  if(!root)return;
  const locale=root.dataset.locale==="cs"?"cs":"en";
  const state=studyState(root,{stop:stops.slice(1).map((_,i)=>String(i+2)),tz:editions});
  const select=root.querySelector<HTMLInputElement>("input[type=range]")!;
  const rules=[...root.querySelectorAll<HTMLInputElement>("[name=tz]")];
  const jumps=root.querySelectorAll<HTMLButtonElement>("[data-jump]");
  const moves=root.querySelectorAll<HTMLButtonElement>("[data-move]");
  const arrivals=root.querySelectorAll<HTMLElement>(".arrival");
  const needle=root.querySelector<HTMLElement>(".needle")!;
  const line=root.querySelector<SVGPathElement>(".chart path")!;
  const replace=(container:HTMLElement,key:string,text:string)=>{
    const node=container.querySelector<HTMLElement>("[data-"+key+"]")!;
    if(node.textContent!==text)node.textContent=text;
  };
  let shown:Edition|undefined;
  const render=(save=true)=>{
    const stop=select.valueAsNumber;
    const tz=rules.find(input=>input.checked)!.value as Edition;
    const pair=leg(stop,tz,locale);
    select.setAttribute("aria-valuetext",pair.desc);
    replace(root,"number",String(stop));
    jumps.forEach(button=>button.setAttribute("aria-pressed",String(Number(button.dataset.jump)===stop)));
    moves[0].setAttribute("aria-disabled",String(stop===2));
    moves[1].setAttribute("aria-disabled",String(stop===stops.length));
    arrivals.forEach((element,i)=>{
      for(const [key,value] of Object.entries(pair.views[i]))replace(element,key,value);
    });
    for(const key of ["elapsed","delta","trend","explanation"] as const)replace(root,key,pair[key]);
    needle.style.left=pair.mark.x*100+"%";
    needle.querySelector("i")!.style.top=pair.mark.y*100+"%";
    if(shown!==tz){
      const graph=profile(tz);
      replace(root,"count",String(graph.count));
      replace(root,"edition","("+tz+")");
      line.setAttribute("d",graph.path);
      shown=tz;
    }
    if(save)state.save({stop:String(stop),tz});
  };
  const read=()=>{
    const params=state.read();
    select.value=params.get("stop")||String(firstPair);
    rules.forEach(input=>input.checked=input.value===(params.get("tz")||"2026f"));
    render(false);
  };
  moves.forEach(button=>button.addEventListener("click",()=>{
    if(button.getAttribute("aria-disabled")==="true")return;
    select.valueAsNumber+=Number(button.dataset.move);
    render();
  }));
  jumps.forEach(button=>button.addEventListener("click",()=>{select.value=button.dataset.jump!;render()}));
  rules.forEach(input=>input.addEventListener("change",()=>render()));
  select.addEventListener("input",()=>render());
  for(const event of ["popstate","pageshow"])window.addEventListener(event,read);
  read();
  root.querySelectorAll<HTMLElement>(".settings,.navigator").forEach(el=>el.hidden=false);
}
