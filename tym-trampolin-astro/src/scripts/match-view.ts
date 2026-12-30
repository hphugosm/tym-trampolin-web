import { studyState } from "./study-state";
import { candidates, excerpt, offsets, alignLine, voteText } from "./fingerprint";

export function initMatching(root: HTMLElement) {
  const cs = root.dataset.locale === "cs";
  const state = studyState(root, {sample:candidates.map(c=>c.id), shift:offsets.map(String)});
  const recordings = Array.from(root.querySelectorAll<HTMLInputElement>("[name=sample]"));
  const bins = Array.from(root.querySelectorAll<HTMLInputElement>("[name=offset]"));
  const scope = root.querySelector<HTMLElement>(".scope")!;
  const peak = root.querySelector<HTMLButtonElement>(".peak")!;
  function paint(choice:number, shift:number) {
    const data=candidates[choice];
    recordings[choice].checked=true;
    bins[shift].checked=true;
    scope.dataset.sample=data.id;
    root.querySelector(".excerpt")!.setAttribute("transform",`translate(${shift*56} 0)`);
    root.querySelector("[data-start]")!.textContent="+"+shift+" s";
    root.querySelector("[data-record]")!.textContent=data.id.toUpperCase();
    const lane=root.querySelector(`[data-lane=${data.id}]`)!;
    for (const [i,time] of data.times.entries()) {
      const match = data.votes[i]===shift;
      root.querySelector(`[data-query="${i}"]`)!.classList.toggle("aligned",match);
      if (time===null) continue;
      const link=lane.querySelector(`[data-i="${i}"]`)!;
      link.setAttribute("d",alignLine(excerpt[i]+shift,time));
      link.classList.toggle("aligned",match);
      lane.querySelector(`[data-pair="${i}"]`)!.classList.toggle("aligned",match);
    }
    bins.forEach((radio,i)=>{
      const votes=data.bins[i];
      radio.parentElement!.querySelector<HTMLElement>(".bar")!.style.setProperty("--count",String(votes));
      radio.parentElement!.querySelector(".count")!.textContent=String(votes);
      radio.setAttribute("aria-label", cs ? `${i} s, počet hlasů ${votes}` : `${i} s, ${votes} ${votes===1?"vote":"votes"}`);
    });
    root.querySelector(".answer")!.textContent=voteText(choice,shift,cs);
  }
  function restore() {
    const saved=state.read();
    paint(saved.get("sample")==="b" ? 1 : 0,Number(saved.get("shift")??1));
  }
  function update(best:boolean) {
    const choice=recordings[1].checked?1:0;
    const shift=best?candidates[choice].peak:bins.findIndex(r=>r.checked);
    paint(choice,shift);
    state.save({sample:candidates[choice].id,shift:String(shift)});
  }
  restore();
  root.querySelectorAll<HTMLElement>("fieldset").forEach(set=>set.hidden=false);
  for(const input of [...recordings,...bins]) input.addEventListener("change",()=>update(false));
  peak.addEventListener("click",()=>update(true));
  peak.hidden=false;
  window.addEventListener("popstate",restore);
}
