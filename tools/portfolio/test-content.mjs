// Editorial regressions use an isolated clone. None of the test data is written.
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {fileURLToPath} from "node:url";
import {books} from "./books.mjs";
import {academicCVs} from "./cv.mjs";
import {byId} from "./selection.mjs";
import {orderedResults,timelineYears} from "../../tym-trampolin-astro/src/data/chronology.ts";

const data=JSON.parse(execFileSync(process.execPath,[
  "--experimental-strip-types",fileURLToPath(new URL("../export-materials.mjs",import.meta.url)),
],{encoding:"utf8"}));

for(const key of ["cv","press"]) assert.match(data.dates[key],/^\d{1,2}\. \d{1,2}\. \d{4}$/);
for(const rows of [data.team,data.projects,data.results,...data.projects.map(p=>p.links)]) {
  for (const row of rows) {
    assert.ok(row.id);
    assert.equal(byId(rows,row.id),row);
  }
}
for(const member of data.team) for(const id of member.work) byId(data.projects,id);
for(const result of data.results) {
  if(result.study!=="island") byId(data.projects,result.study);
  assert.match(result.date,/^\d{4}-\d{2}(-\d{2})?$/);
  assert.ok(result.href.startsWith("https://"));
}
for(const project of data.projects) for (const field of ["title","summary","status","date","role","limit"]) {
  for(const l of ["en","cs"]) assert.ok(project[field][l].trim(),project.id+": "+field+" "+l);
}

const names=new Set(data.team.map(m=>m.name));
for (const project of data.projects) {
  const people = [...project.people,...(project.attendees||[])];
  assert.ok(people.length && people.every(name=>names.has(name)),project.id+" unknown profile");
  assert.equal(new Set(people).size, people.length,project.id+" repeated profile");
  if (project.attribution==="individual") assert.equal(project.people.length,1,project.id);
  if (project.attribution==="pair") assert.equal(project.people.length,2,project.id);
  if (project.progress) {
    const {asOf,reviewOn,events}=project.progress;
    for(const day of [asOf,reviewOn]) assert.equal(new Date(day).toISOString().slice(0,10),day);
    assert.ok(asOf<reviewOn && events.length>0,project.id+" progress dates");
    for (const event of events) for (const field of ["label","text"]) {
      assert.ok(event[field].cs.trim() && event[field].en.trim(),project.id+" missing progress translation");
    }
    const due = new Date().toISOString().slice(0,10)>=reviewOn;
    console.log((due ? "Review due" : "Next status review")+" · "+reviewOn+" · "+project.id+" · snapshot "+asOf);
  }
}

const update=structuredClone(data);
update.team.reverse();
update.results.reverse().unshift({...update.results[0],id:"fixture",date:"2027-01-01"});
update.projects.reverse().unshift({...update.projects.at(-1),id:"fixture"});
for(const p of update.projects.filter(p=>p.id!=="fixture")) {
  p.links.reverse().unshift({id:"fixture",href:"https://example.invalid/",label:{en:"New",cs:"Nové"}});
  p.method.unshift({en:"New",cs:"Nové"});
}
for(const l of ["en","cs"]) {
  const records=academicCVs(data,l);
  assert.deepEqual(records.map(r=>r.file).sort(),data.team.map(m=>m.id).sort());
  assert.ok(JSON.stringify(records)===JSON.stringify(academicCVs(update,l)),"CV credits changed");
  for (const draft of records) {
    assert.ok(!draft.body.includes("undefined") && draft.body.includes("OpenAI Codex"), draft.file);
  }
  const prior=books(data,l);
  const next=books(update,l);
  assert.deepEqual(next.map(x=>x.file),prior.map(x=>x.file));
  for (const [i,doc] of prior.entries()) {
    assert.ok(doc.body.length>0 && !doc.body.includes("undefined"),doc.file);
    assert.ok(next[i].body===doc.body,"Check role, result and source stability in "+doc.file+" "+l);
  }
}
assert.throws(()=>byId([],"missing"),/Expected one/);
assert.throws(()=>byId([{id:"a"},{id:"a"}],"a"),/Expected one/);
const rows=[...update.results,{id:"another",date:"2026-10-25"},{id:"previous",date:"2025-01"}];
const displayed=orderedResults(rows).map(r=>r.id);
assert.deepEqual(displayed.slice(0,2), ["fixture","another"]);
assert.equal(displayed.at(-1), "previous");
assert.deepEqual(orderedResults(rows.reverse()).map(r=>r.id), displayed);
assert.deepEqual(orderedResults(rows,true),orderedResults(data.results,true));
assert.throws(()=>orderedResults([],true),/featured/);
assert.throws(()=>orderedResults([{id:"bad",date:"2027-02-29"}]),/result date/);

const old={id:"milestone-03",month:"2026-05"};
const later={id:"future",month:"2027-01"};
const earlier={id:"earlier",month:"2026-02"};
assert.deepEqual(timelineYears([old,later,earlier]),[["2027",[later]],["2026",[earlier,old]]]);
assert.throws(()=>timelineYears([old,old]),/permanent link/);
console.log("PASS bilingual print selections, changed order, additional studies, 2027 dates and stable identifiers.");
