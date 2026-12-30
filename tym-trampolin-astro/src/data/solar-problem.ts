import atlas from "./energy.json" with {type:"json"};
import population from "./solar-population.json" with {type:"json"};
import type { Locale } from "../i18n/routes.ts";

// The web activity and the printable handout always use the same local rows.
export function solarProblem(l:Locale) {
  const cs=l==="cs";
  const fmt=(n:number,digits=0)=>new Intl.NumberFormat(cs?"cs-CZ":"en-GB",{
    maximumFractionDigits:digits,minimumFractionDigits:digits,
  }).format(n);
  return (["CZ031","CZ032"] as const).map((id,i)=>{
    const area=atlas.figures.find(r=>r.id===id)!;
    const mw=area.stats[1].value;
    const {known,all}=population[id];
    return { id,name:cs?area.name:(i===0?"South Bohemia":"Plzeň"),
      mw:fmt(mw,5), known:fmt(known), all:fmt(all),
      covered:fmt(area.stats[1].available), total:fmt(area.count),
      rateKnown:fmt(1000*mw/known,3),rateAll:fmt(1000*mw/all,3),
      coverage:fmt(100*known/all,1), missing:fmt(all-known),
    };
  });
}
