import { motionReduced } from "./effects";
import { studyState } from "./study-state";
import { clocks, differenceText, frameAt, initialTime, stops, timeText } from "./cadence";
import { makeRibbon } from "./ribbon";

export function initCadence(root:HTMLElement) {
  const cs=root.dataset.locale==="cs";
  const state=studyState(root,{ms:stops.map(String)});
  const canvas=root.querySelector("canvas")!;
  const fallback=root.querySelector<HTMLElement>("[data-fallback]")!;
  const control=root.querySelector<HTMLInputElement>("#frame-time")!;
  const label=root.querySelector<HTMLElement>("[data-time]")!;
  const play=root.querySelector<HTMLButtonElement>("[data-play]")!;
  const readout=root.querySelector<HTMLElement>(".readout")!;
  const clocksUI=Array.from(root.querySelectorAll<HTMLElement>(".strip"),strip=>({
    ticks:strip.querySelectorAll("i"),
    cursor:strip.querySelector<HTMLElement>(".cursor")!,
    stamp:strip.querySelector<HTMLElement>("[data-stamp]")!,
  }));
  let draw: ReturnType<typeof makeRibbon> | undefined;
  let playing=0;
  let time=initialTime;
  let lastImage="";
  function paint(value:number) {
    time=value;
    control.value=String(time);
    label.textContent=timeText(time,cs);
    control.setAttribute("aria-valuetext",label.textContent);
    const frames=clocks.map(clock=>frameAt(clock,time));
    const key=frames.map(frame=>frame.position).join("-");
    const dirty=key!==lastImage;
    clocksUI.forEach(({cursor,ticks,stamp},i)=>{
      cursor.style.left=time/10+"%";
      if(!dirty)return;
      const frame=frames[i];
      ticks.forEach((tick,k)=>tick.classList.toggle("here",k===frame.position));
      stamp.textContent=timeText(frame.time,cs);
      if(draw)draw(.045+frame.time/2100,i*720,0,720,480);
    });
    readout.textContent=differenceText(time,cs);
    lastImage=key;
  }
  function showTimelineOnly() {
    draw=undefined;
    canvas.hidden=true;
    fallback.hidden=false;
  }
  function setup() {
    try {
      const gl=canvas.getContext("webgl2",{alpha:false,antialias:true});
      if(!gl) return showTimelineOnly();
      draw=makeRibbon(gl);
      canvas.hidden=false;
      fallback.hidden=true;
      lastImage="";
      paint(time);
    } catch { showTimelineOnly(); }
  }
  function stop() {
    cancelAnimationFrame(playing);
    playing=0;
    play.textContent=cs?"Přehrát 5× pomaleji":"Play at ⅕ speed";
    readout.setAttribute("aria-live","polite");
  }
  function preview(value:number) {
    paint(value);
    state.preview({ms:String(time)});
  }
  function save() { state.save({ms:String(time)}); }
  function seek(t:number) { stop();paint(t);save(); }
  function restore() { stop();paint(Number(state.read().get("ms")??initialTime)); }
  function effects() {
    if(playing && motionReduced()) {stop();save();}
    play.hidden=motionReduced();
  }
  canvas.addEventListener("webglcontextlost",event=>{event.preventDefault(); showTimelineOnly();});
  canvas.addEventListener("webglcontextrestored",setup);
  control.addEventListener("input",()=>{stop();preview(control.valueAsNumber);});
  control.addEventListener("change",save);
  play.addEventListener("click",()=>{
    if(playing || motionReduced()){stop();save();return;}
    const started=performance.now();
    play.textContent=cs?"Zastavit":"Stop";
    readout.setAttribute("aria-live","off");
    function tick(now:number) {
      // Only advance the sample clock. A slow display can skip paint calls
      // without changing the comparison or the elapsed duration.
      const ms=Math.min(1000,Math.max(0,Math.round((now-started)/50)*10));
      if(ms!==time)preview(ms);
      if(ms===1000 || document.hidden || motionReduced()){stop();save();return;}
      playing=requestAnimationFrame(tick);
    }
    playing=requestAnimationFrame(tick);
  });
  root.querySelector(".share-study button")?.addEventListener("click",()=>{if(playing){stop();save();}},true);
  for(const button of root.querySelectorAll<HTMLButtonElement>("[data-jump]")) {
    button.addEventListener("click",()=>seek(Number(button.dataset.jump)));
  }
  window.addEventListener("popstate",restore);
  document.addEventListener("trampolin:effects-change",effects);
  matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change",effects);
  document.addEventListener("visibilitychange",()=>{if(playing && document.hidden){stop();save();}});
  restore();
  setup();
  effects();
  control.hidden=false;
  root.querySelector<HTMLElement>(".switches")!.hidden=false;
}
