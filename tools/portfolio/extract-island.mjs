// Read a local copy of the public, frozen calculator as data. Never execute it.
// Source: https://github.com/hphugosm/eon-kalkulacka-2026/tree/b63906555f5aec934d0c300df237ee641517822d
// node tools/portfolio/extract-island.mjs /path/to/eon-kalkulacka-2026/index.html
import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
const root = new URL("../../tym-trampolin-astro/",import.meta.url);
const html = await readFile(process.argv[2],"utf8");
const {variants,required_cases:ids,selected_alias,prices} = JSON.parse(
  html.match(/<script id="dataset" type="application\/json">([\s\S]+?)<\/script>/)[1]
);
assert.equal(selected_alias,"F24");
const cell=prices.assets.find(asset=>asset.id==="bess_energy");
assert.deepEqual([cell.eur_per_unit,cell.lifetime_years,prices.horizon_years,prices.real_discount,
  prices.fixed_opex_fraction,prices.capex_multiplier,prices.salvage_factor,prices.replacement_factor],
  [150000,15,25,.05,.02,1,1,1]);
assert.equal(new Set(ids).size,88);
for(const id of ids)assert.match(id,/^[a-zA-Z0-9][a-zA-Z0-9_.-]*$/);
const variantsInStudy = ["F16","F16P","F24","F24P"];
const rows = new Map();
const fixed = {};
const minutes = value => Math.round(value * 1e6) / 1e6; // comparison tolerance, minutes
for (const name of variantsInStudy) {
  const v=variants.find(item=>item.id===name);
  const c=v.config;
  const battery=Number(name.slice(1,3));
  assert.deepEqual([c.wind_mw,c.pv_mw,c.bess_mwh,c.bess_initial_mwh,c.bess_mw,c.h2_mwh_lhv,c.reserve_deadline_minutes],
    [60000,5000,battery*1000,battery*500,12000,24000000,90]);
  assert.equal(v.pve?.units||0,Number(name.endsWith("P")));
  if (v.pve?.units) assert.deepEqual([v.pve.generation_mw,v.pve.output_mwh],[475,2300]);
  assert.deepEqual([v.tested,v.passed,v.raw_passed,v.verified],[88,88,85,true]);
  const records = new Map(v.cases.map(item=>[item.id,item]));
  assert.equal(records.size,ids.length);
  const points=ids.map(id=>records.get(id));
  assert(points.every(item=>item?.passed===true && Number.isFinite(item.restore)));
  assert.deepEqual(points.filter(item=>item.raw_passed===false).map(item=>item.id),["forecast-0-L","forecast-0-R","forecast-0-W"]);
  assert.equal(minutes(Math.max(...points.map(item=>item.restore))),minutes(v.restore));
  rows.set(name,points);
  // Strict allowlist. Source provenance paths and unrelated metadata are not needed.
  fixed[name]={capex:v.expected_capex,lcc:v.expected_lcc,restore:minutes(v.restore)};
}
const paired=ids.map((id,i)=>{
  const values=variantsInStudy.map(name=>minutes(rows.get(name)[i].restore));
  assert.deepEqual(values.slice(0,2),values.slice(2));
  return {id,before:values[2],after:values[3],delta:minutes(values[3]-values[2])};
});
const changed=paired.filter(item=>item.delta!==0);
assert.deepEqual([-1,0,1].map(sign=>paired.filter(item=>Math.sign(item.delta)===sign).length),[9,76,3]);
const cases=["case_id,"+variantsInStudy.map(name=>name+"_reserve_restore_min")+
  ",F24P_minus_F24_min,passed_all_four,raw_passed_all_four",
  ...paired.map(({id,before,after,delta},i)=>[id,before,after,before,after,delta,true,
    variantsInStudy.every(name=>rows.get(name)[i].raw_passed)].join(","))];
await writeFile(new URL("public/media/portfolio/island-cases.csv",root),cases.join("\n")+"\n");
await writeFile(new URL("src/data/island-results.json",root),JSON.stringify({fixed,changed},null,2)+"\n");
console.log("Verified four variants and all 352 records against case IDs.");
