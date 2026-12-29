// Server-side only. Validate every edition with tools/records.py. The current
// issue is always the last index entry, including multiple corrections in one day.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { tr } from "./evidence";
import type { Localized } from "./site";
import { portfolio } from "./portfolio";

export const basis = {
  competition: tr("Competition record","Soutěžní doklad"),
  code: tr("Public code or data","Veřejný kód či data"),
  mixed: tr("Code and team account","Kód a sdělení týmu"),
  private: tr("Internal test","Interní test"),
  reported: tr("Team account","Sdělení týmu"),
  artifact: tr("Working example","Funkční ukázka"),
  publication: tr("School magazine","Školní časopis"),
};
type Text = Localized<string>;
type Entry = {
  id:string; title:Text; period:Text; basis:keyof typeof basis;
  student:Text; assistance:Text|null; addition:Text;
  references:{label:Text;href:string}[];
};
type Check = {
  id:string; entry:string; guide:string; inputs:string[]; title:Text;
  method:Text; result:Text; limit:Text; metrics:Record<string,unknown>;
};
type Edition = {
  edition:string; recorded:string; change:Text; previous:string|null;
  production:{
    agent:string; direction:Text; autonomous:Text; illustration:Text; verification:Text;
    review:null|{url:string;date:string;scope:Text};
  };
  checks:Check[]; entries:Entry[];
  archive:{sha256:string; files:Record<string,string>};
};
const read = (file:string) => JSON.parse(readFileSync(resolve("public/research",file),"utf8"));
const releases:Record<string,string> = read("index.json");
export const editions = Object.entries(releases).reverse().map(([id,fingerprint])=>{
  if (!/^\d{4}-\d\d-\d\d-v[1-9]\d*$/.test(id)) throw Error("Invalid research edition");
  const record:Edition = read(id+"/record.json");
  if (record.edition !== id) throw Error("Research index does not match "+id);
  return {id,fingerprint,path:"/research/"+id+"/",record};
});
export const journal:Edition = editions[0].record;
export const entries = new Map(journal.entries.map(entry=>[entry.id,entry]));
for(const id of [...portfolio.map(project=>project.id),"island","shake"]) {
  if(!entries.has(id)) throw Error("Add a contribution record before publishing "+id);
}
export const recordingDate = (locale:"en"|"cs")=>new Date(journal.recorded).toLocaleDateString(
  locale==="cs"?"cs-CZ":"en-GB",{dateStyle:"long",timeZone:"UTC"},
);
