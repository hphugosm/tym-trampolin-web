import inputs from "./forecast.json" with {type:"json"};
import type { Locale } from "../i18n/routes.ts";

export type Series = {name:string; net:number[]};
export const panel: Record<string, Series> = inputs;
export const years = [2023, 2024, 2025];
export const regional = "CZ042";
export const placeCount = Object.keys(panel).length - 1;

// Keep predictions in thirds of a person until display. This also handles
// negative balances, ties and integer windows without floating-point drift.
export function prediction(values:number[],year:number) {
  const end=year-2020;
  const past=values.slice(end-3,end);
  const previous=3*past[2];
  const mean=past.reduce((sum,n)=>sum+n,0);
  const actual=3*values[end];
  return {year, past, previous, mean, actual,
    aePrevious:Math.abs(previous-actual), aeMean:Math.abs(mean-actual)};
}

function annual(data:Series[]) {
  return years.map(year=>{
    let last=0, average=0;
    for(const entry of data) {
      const row=prediction(entry.net,year);
      last+=row.aePrevious;
      average+=row.aeMean;
    }
    return {year,last,average,n:data.length};
  });
}
export type Annual = ReturnType<typeof annual>;
export const municipal = annual(Object.entries(panel).filter(([id])=>id!==regional).map(([,value])=>value));
export const region = annual([panel[regional]]);
export function scores(records:Annual) {
  if(!records.length)return null;
  const count=records.reduce((total,row)=>total+row.n,0);
  return {
    count,
    last:records.reduce((sum,item)=>sum+item.last,0)/(3*count),
    average:records.reduce((sum,item)=>sum+item.average,0)/(3*count),
  };
}
const gaps=municipal.map(r=>(r.last-r.average)/(3*r.n));
export const firstGap=gaps[0];
export const laterGains=-(gaps[1]+gaps[2]);

export function numbers(l:Locale) {
  const fmt=(digits:number,sign=false)=>new Intl.NumberFormat(l==="cs"?"cs-CZ":"en-GB",{
    minimumFractionDigits:digits,maximumFractionDigits:digits,signDisplay:sign?"exceptZero":"auto",useGrouping:true,
  });
  const decimal=fmt(2), whole=fmt(0), signed=fmt(0,true);
  return {
    number:(x:number)=>decimal.format(x),
    count:(x:number)=>whole.format(x),
    change:(x:number)=>signed.format(x).replace("-","−"),
    expression:(values:number[])=>values.map((v,i)=>i===0?whole.format(v).replace("-","−"):
      (v<0?"− ":"+ ")+whole.format(Math.abs(v))).join(" "),
    thirds:(x:number)=>(x%3 ? decimal.format(x/3) : whole.format(x/3)).replace("-","−"),
  };
}
export function conclusion(l:Locale, records: Annual) {
  const cs=l==="cs";
  const values=scores(records);
  const {number,count}=numbers(l);
  if(!values)return {
    sample:cs?"Vyberte alespoň jeden rok.":"Select at least one year.",
    last:"—",average:"—",result:cs?"Bez údajů nelze chyby porovnat.":"No observations to compare.",
  };
  const lastWins=values.last<values.average;
  return {
    sample:cs?count(values.count)+" pozorování":count(values.count)+" municipality-years",
    last:number(values.last),average:number(values.average),
    result:values.last===values.average?(cs?"Obě pravidla mají stejnou chybu.":"Both rules have the same error."):
      cs?(lastWins?"Menší chybu má loňská hodnota.":"Menší chybu má průměr tří let."):
      (lastWins?"The previous year has the smaller error.":"The three-year mean has the smaller error."),
  };
}
