/**
 * Run with local read-only clones of energomapa-cr and TT-Decin, in that order.
 * No requests or private inputs. Artwork and aggregates are derived from public
 * geometry and data. For sources and exclusions see docs/portfolio-data.md.
 */
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const app = fileURLToPath(new URL('../tym-trampolin-astro/', import.meta.url));
const [energy, migration] = process.argv.slice(2);
if (!energy || !migration) throw Error('Usage: node tools/export-atlases.mjs <energomapa-cr> <TT-Decin>');
const json = (base, file) => JSON.parse(fs.readFileSync(path.join(base, file), 'utf8'));
const revision = dir => execFileSync('git', ['-C', dir, 'rev-parse', 'HEAD'], {encoding:'utf8'}).trim();
const energySHA = revision(energy);
const decinSHA = revision(migration);
assert.equal(energySHA, '94d30a807f307c67afd1c1bcc3a3c5a56ea59545');
assert.equal(decinSHA, 'b765a69e0dafe012dbf181f16ddc790c41c3ae21');
const data = file => json(energy, 'public/data/' + file);
const all = data('territories.json').territories;
const municipalities = all.filter(t => t.level === 'municipality');
assert.equal(new Set(municipalities.map(t => t.id)).size, 6258);
assert.equal(municipalities.filter(t => t.status === 'U').length, 4);
const manifest = data('manifest.json');
assert.equal(manifest.metrics.filter(m => m.status === 'verified').length, 22);
const catalog = data('databank/index.json');
assert.equal(catalog.datasets.length, 43);
assert.equal(catalog.datasets.reduce((sum,d) => sum + d.rowCount, 0), 71005);
const ids = ['solar_potential_kwh_kwp_year', 'solar_capacity', 'ev_charging_points'];
const layers = ids.map(id => {
  const { years, aggregation, source, path: file, status } = manifest.metrics.find(m => m.id === id);
  assert.equal(status, 'verified');
  assert.equal(years.length, 1);
  return { id, source: source.url, date: source.asOf || source.referencePeriod, aggregation, values:data(file).values[years[0]] };
});
const figures = all.filter(t => t.level !== 'municipality').map(t => {
  const children = municipalities.filter(m => t.level === 'country' || m.regionId === t.id);
  const stats = layers.map(({values,aggregation}) => {
    const valid = children.filter(m => Number.isFinite(values[m.id]));
    assert.ok(valid.length);
    const weighted = aggregation === 'area_weighted_mean';
    assert.ok(weighted || aggregation === 'sum');
    const total = valid.reduce((sum,m) => sum + values[m.id] * (weighted ? m.areaKm2 : 1),0);
    const denom = weighted ? valid.reduce((sum,m) => sum + m.areaKm2,0) : 1;
    return { value: Number((total/denom).toFixed(5)), available: valid.length };
  });
  return {id:t.id,name:t.name,count:children.length,stats};
});
assert.equal(figures.length,15);
assert.deepEqual(figures[0].stats.map(m => m.available), [6258,4484,530]);
assert.deepEqual(figures[0].stats.map(m => m.value), [1075.50854,3142.90455,6601]);

// Local equirectangular projection around the centre latitude. Quantise to a
// display pixel and remove repeats. The diagrams are not for surveying.
function project(features, width, height, margin) {
  function rings(feature) {
    const { type, coordinates } = feature.geometry;
    return type === 'Polygon' ? coordinates : coordinates.flat();
  }
  const points = features.flatMap(f => rings(f).flat());
  const xx = points.map(p => p[0]), yy = points.map(p => p[1]);
  const x = (Math.min(...xx)+Math.max(...xx))/2, y = (Math.min(...yy)+Math.max(...yy))/2;
  const longitude = Math.cos(y * Math.PI / 180);
  const k = Math.min((width-2*margin)/(Math.max(...xx)-Math.min(...xx))/longitude,
    (height-2*margin)/(Math.max(...yy)-Math.min(...yy)));
  return f => rings(f).map(ring => {
    const vertices = ring.map(([lon,lat]) => [Math.round(width/2+(lon-x)*longitude*k),Math.round(height/2-(lat-y)*k)].join(','))
      .filter((p,i,list) => !i || p !== list[i-1]);
    return 'M' + vertices.join(' ') + 'Z';
  }).join('');
}
const regions = data('geo/overview.geojson').features.filter(f => f.id !== 'CZ');
const shape = project(regions,820,490,10);
const paths = Object.fromEntries(regions.map(f => [f.id,shape(f)]));
assert.ok(figures.slice(1).every(row => paths[row.id]));
const output = { version: catalog.version, sha:energySHA, layers:layers.map(({id,source,date}) => ({id, source, date})), figures, paths };
fs.writeFileSync(path.join(app, 'src/data/energy.json'), JSON.stringify(output)+'\n');
const csv = [['area','code','source_areas','pvgis_kWh_per_kWp_year_2005_2023','pvgis_coverage','eru_pv_MW_2026_10_01','eru_coverage','mpo_charge_points_2026_09_30','mpo_coverage',
    'atlas_version','source_manifest','charging_method','pvgis_source','eru_source','mpo_source'],
  ...figures.map(row => [row.name,row.id,row.count,...row.stats.flatMap(s=>[s.value,s.available]),
    catalog.version, `https://github.com/hphugosm/energomapa-cr/blob/${energySHA}/public/data/manifest.json`,
    `https://github.com/hphugosm/energomapa-cr/blob/${energySHA}/docs/charging-methodology.md`,
    ...layers.map(layer=>layer.source)])];
const csvValue = field => /[",\r\n]/.test(String(field)) ? '"'+String(field).replaceAll('"','""')+'"' : String(field);
fs.writeFileSync(path.join(app, 'public/media/portfolio/energy-0.6.1.csv'), csv.map(row => row.map(csvValue).join(',')).join('\n')+'\n');

const {records} = json(migration, 'data/radar-data.json');
const {features} = json(migration, 'data/radar-geography.json');
assert.equal(records.length, 9204);
assert.equal(features.length,354);
const balances = new Map(records.filter(r => r.year === 2025).map(r => [r.code, (r.incoming - r.outgoing)/r.populationStart]));
// The accessible summary alongside the map is an assertion about this snapshot.
const rates = [...balances.values()];
assert.deepEqual([rates.filter(v=>v>0).length, rates.filter(v=>v<0).length, rates.filter(v=>v===0).length], [226,116,12]);
const cutoff = .02125;
assert.equal(rates.filter(v=>Math.abs(v)>=cutoff).length,95);
const geography = project(features, 1200, 735, 65);
const poster = features.map(f => {
  const v=balances.get(f.properties.code);
  assert.ok(Number.isFinite(v));
  const color = v===0 ? '#f6f7ff' : v<0 ? '#ff5726' : '#173da5';
  const opacity = v===0 ? 1 : Math.min(1,.32+.68*Math.abs(v)/cutoff);
  return `<path d="${geography(f)}" fill="${color}" fill-opacity="${opacity.toFixed(2)}"/>`;
});
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 735">
<title>Ústecký kraj · 2025</title><desc>Migration balance divided by January population. Orange negative, blue positive, white zero. Derived from Czech Statistical Office population records (CC BY 4.0) on ČÚZK / RÚIAN boundaries, via TT-Decin ${decinSHA}.</desc>
<defs><pattern id="dots" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#173da5" opacity=".27"/></pattern></defs>
<path fill="#dbe5ff" d="M0 0h1200v735H0z"/><path fill="url(#dots)" d="M0 0h1200v735H0z"/>
<g stroke="#f8f8f4" stroke-width="1.25" fill-rule="evenodd" stroke-linejoin="round">${poster.join('\n')}</g>
<path fill="none" stroke="#173da5" stroke-width="2" d="M74 80h34m-17-17v34m1002 558h34m-17-17v34"/>
</svg>`;
fs.writeFileSync(path.join(app, 'public/media/portfolio/migration-print.svg'), svg+'\n');
console.log('Verified atlas snapshots and generated 14 regions, national aggregates and a migration print for 354 municipalities.');
