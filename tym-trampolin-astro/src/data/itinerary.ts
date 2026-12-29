import records from "./flight.json" with {type:"json"};
import type { Locale } from "../i18n/routes.ts";

type Stop = [place:string, country:string, elapsed:number, earlier:number, revised:number];
export const stops = records as Stop[];
export const editions = ["2026e","2026f"] as const;
export type Edition = typeof editions[number];
export const firstPair = 829;
export const examplePairs = [513,798,829,899];
const start = 5 * 3600;
const day = 24 * 3600;
const pad = (n:number) => String(n).padStart(2,"0");
const local = (r: Stop, release: Edition) => start + r[2] + 60 * r[release==="2026e"?3:4];
const clock = (s:number) => pad(Math.floor(s/3600)%24)+":"+pad(Math.floor(s/60)%60)+":"+pad(s%60);
const duration = (delta:number) => {
  const x = Math.abs(delta);
  const fields = [Math.floor(x/3600), Math.floor(x/60)%60, x%60];
  const parts = fields.map((n,i) => n?n+[" h"," min"," s"][i]:"").filter(Boolean);
  return (delta<0?"−":"")+(parts.join(" ")||"0 s");
};
const date = (cs:boolean,sec:number) => String(sec>=day?25:24)+(cs?". 12.":" Dec");
const city = (name:string,cs:boolean) => cs?
  ({"Alexandria":"Alexandrie","Prague":"Praha","London":"Londýn","Paris":"Paříž",
    "Tokyo":"Tokio","Cairo":"Káhira","Rome":"Řím","Vienna":"Vídeň","Berlin":"Berlín"} as Record<string,string>)[name]??name : name;

export function marker(index:number,edition:Edition) {
  // Horizontal position is stop order. Vertical position is a local clock reading, 18–23 h.
  return {x:index/(stops.length-1),y:(23*3600-local(stops[index],edition))/(5*3600)};
}
export const midnight = stops.findIndex(row=>start+row[2]>=day);
export function profile(edition:Edition) {
  let count=0;
  const path = stops.map((r,i)=>{
    if(i>0&&local(r,edition)<local(stops[i-1],edition))count++;
    const {x,y}=marker(i,edition);
    return (i===0?"M":"L")+(x*1000).toFixed(1)+" "+(y*250).toFixed(1);
  }).join("");
  return {count,path};
}

export function leg(end:number, edition:Edition, locale:Locale) {
  const cs=locale==="cs";
  const pair=stops.slice(end-2,end);
  const views=pair.map((row,i)=>{
    const offset=row[edition==="2026e"?3:4];
    const utc=start+row[2];
    return {
      place:city(row[0],cs), code:(end-1+i)+" · "+row[1],
      date:date(cs,utc), utc:clock(utc), wall:clock(local(row,edition)),
      zone:"UTC "+(offset<0?"−":"+")+pad(Math.floor(Math.abs(offset)/60))+(offset%60?":"+pad(Math.abs(offset)%60):""),
    };
  });
  const elapsed=pair[1][2]-pair[0][2];
  const delta=local(pair[1],edition)-local(pair[0],edition);
  const focus=pair[0][3]!==pair[0][4] ? 0 : pair[1][3]!==pair[1][4] ? 1 : -1;
  const explanation=focus>=0 ? (cs?views[focus].place+" · podle novějších pravidel je o hodinu víc." :
    "The two editions differ by one hour in "+views[focus].place+".") :
    (cs?"Pro tuto dvojici dávají obě vydání stejný výsledek.":"Both editions agree on this pair.");
  const trend=delta<0 ? (cs?"Místní čas jde zpět":"Local clock goes back") :
    (cs?"Místní čas jde vpřed":"Local clock advances");
  const desc=(cs?"Zastávky ":"Stops ")+(end-1)+"–"+end+" · "+views[0].place+" → "+views[1].place;
  return {views, desc, mark:marker(end-1,edition), elapsed:duration(elapsed),
    delta:duration(Math.abs(delta)), trend, explanation};
}
