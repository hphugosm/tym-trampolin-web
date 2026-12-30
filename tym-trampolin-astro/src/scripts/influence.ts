import { studyState } from "./study-state";

interface Pair {base:number; chosen:number}
interface Sample extends Pair {size:number}

// Each place contributes the same seven years. Removing one changes the
// evaluation weights only. We never re-select, refit or forecast a value here.
export function compare(place:Pair, sample:Sample, cs:boolean) {
  const format=new Intl.NumberFormat(cs?"cs-CZ":"en-GB",{minimumFractionDigits:2,maximumFractionDigits:2});
  const signed=new Intl.NumberFormat(cs?"cs-CZ":"en-GB",{minimumFractionDigits:3,maximumFractionDigits:3,signDisplay:"exceptZero"});
  const total=sample.chosen-sample.base;
  const delta=(total*sample.size-(place.chosen-place.base))/(sample.size-1);
  // Fixed ±0.20 people across all 354 comparisons. The export validates this range.
  function bar(n:number) {
    return {value:signed.format(n),worse:n>0,width:Math.abs(n)*250+"%"};
  }
  return {
    baseline:format.format(place.base),selected:format.format(place.chosen),
    all:bar(total), remaining:bar(delta),
    result:delta>0
      ? (cs?"Po vynechání má nižší chybu klouzavý průměr B2.":"The moving average B2 has the lower error after this exclusion.")
      : (cs?"I po vynechání má nižší chybu výběr modelu.":"The selector still has the lower error after this exclusion."),
  };
}

export function mountInfluence(root:HTMLElement) {
  const cs=document.documentElement.lang==="cs";
  const selector=root.querySelector<HTMLSelectElement>("#town")!;
  const sample:Sample=JSON.parse(root.dataset.sample!);
  const state=studyState(root,{town:[...selector.options].map(t=>t.value)});
  const first=selector.value;
  const shortcuts=root.querySelectorAll<HTMLButtonElement>("[data-town]");
  const mark=root.querySelector<HTMLElement>("[data-gap]")!;
  function render(code:string,save=true) {
    selector.value=code;
    const opt=selector.selectedOptions[0];
    const current=compare({base:Number(opt.dataset.base),chosen:Number(opt.dataset.chosen)},sample,cs);
    const set=(key:string,value:string)=>{ root.querySelector("[data-"+key+"]")!.textContent=value; };
    set("base-value",current.baseline);
    set("chosen-value",current.selected);
    set("excluded-gap",current.remaining.value);
    set("excluded-result",current.result);
    set("town-name",opt.text);
    mark.style.width=current.remaining.width;
    mark.classList.toggle("worse",current.remaining.worse);
    for(const button of shortcuts)button.setAttribute("aria-pressed",String(code===button.dataset.town));
    if(save)state.save({town:code});
  }
  const restore=()=>render(state.read().get("town")||first,false);
  restore();
  root.querySelector<HTMLElement>("[data-switch]")!.hidden=false;
  selector.onchange=()=>render(selector.value);
  for(const button of shortcuts)button.addEventListener("click",()=>render(button.dataset.town!));
  window.addEventListener("popstate",restore);
}
