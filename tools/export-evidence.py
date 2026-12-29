#!/usr/bin/env python3
"""Regenerate teaching tables from pinned public results. Python standard library only.

Run at the repo root with local checkouts of energomapa-cr and TT-Decin, then
the NoKitchen 1.4.1 decision JSON. See docs/portfolio-data.md for attribution.
No training, predictions, planning, network calls or writes to the sources.
"""
import csv
import json
import subprocess
import sys
from collections import Counter, defaultdict

import regional_forecast as forecasts
from pathlib import Path
from statistics import mean

APP = Path(__file__).resolve().parents[1] / 'tym-trampolin-astro'
DATA = APP / 'src/data'
TABLES = APP / 'public/media/portfolio'
ENERGY = '94d30a807f307c67afd1c1bcc3a3c5a56ea59545'
MIGRATION = 'b765a69e0dafe012dbf181f16ddc790c41c3ae21'
KITCHEN_FILE = '7ce433feb4321334b533a4de3ca9fad7bac55cb1'
YEARS = tuple(range(2015, 2022))


def command(*args):
    return subprocess.check_output(args, text=True).strip()


def read(base, filename):
    return json.loads((base / filename).read_text(encoding='utf-8'))


def write_json(name, data):
    text = json.dumps(data, ensure_ascii=False, allow_nan=False, separators=(',', ':'))
    (DATA / name).write_text(text + '\n', encoding='utf-8')


def write_table(name, rows):
    with (TABLES / name).open('w', encoding='utf-8', newline='') as stream:
        writer = csv.DictWriter(stream, fieldnames=rows[0].keys(), lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)


def solar(base):
    assert command('git', '-C', base, 'rev-parse', 'HEAD') == ENERGY
    root = base / 'public/data'
    territories = read(root, 'territories.json')['territories']
    areas = [a for a in territories if a['level'] == 'municipality']
    assert len(areas) == 6258 and {a['populationYear'] for a in areas} == {2025}
    capacity = read(root, 'metrics/solar_capacity.json')['values']['2026']
    rows = []
    for region in territories:
        if region['level'] == 'municipality':
            continue
        members = [a for a in areas if region['level'] == 'country' or a['regionId'] == region['id']]
        known = [a for a in members if isinstance(capacity.get(a['id']), (float, int))]
        mw = round(sum(capacity[a['id']] for a in known), 5)
        selected = sum(a['population'] for a in known)
        full = sum(a['population'] for a in members)
        rows.append(dict(code=region['id'], name=region['name'], assigned_MW=mw,
                         known_areas=len(known), areas=len(members),
                         known_population_2025=selected, all_population_2025=full,
                         known_kW_per_person=round(mw*1000/selected, 9),
                         all_kW_per_person=round(mw*1000/full, 9)))
    for key in ('known', 'all'):
        column = key + '_kW_per_person'
        for i, row in enumerate(sorted(rows[1:], key=lambda a: -a[column]), 1):
            row[key + '_rank'] = i
        rows[0][key + '_rank'] = None
    by_id = {r['code']: r for r in rows}
    assert len(rows) == 15 and rows[0]['code'] == 'CZ'
    assert rows[0]['assigned_MW'] == 3142.90455
    assert (rows[0]['known_population_2025'], rows[0]['all_population_2025']) == (9678455, 10915839)
    assert by_id['CZ031']['known_rank'] == 1 and by_id['CZ032']['all_rank'] == 1
    write_table('solar-population.csv', rows)
    # Country and region IDs are shared with the atlas export. Store only new fields.
    write_json('solar-population.json', {r['code']: dict(known=r['known_population_2025'],
               all=r['all_population_2025'], knownRank=r['known_rank'], allRank=r['all_rank']) for r in rows})
    print('Solar OK: 14 regions + country, two population definitions')


def charging(base):
    assert command('git', '-C', base, 'rev-parse', 'HEAD') == ENERGY
    root = base / 'public/data'
    audit = read(root, 'charging-validation.json')
    records = {p['properties']['row']: p['properties']
               for p in read(root, 'points/charging_stations.json')['points']}
    assert audit['asOf'] == '2026-09-30'
    assert len(records) == audit['sourceRows'] == 3790
    assert sum(r['points'] for r in records.values()) == audit['sourceRowPoints'] == 6601
    assert audit['officialHeaderTotals'] == {'stations': 3783, 'points': 6591}
    groups = audit['ambiguousIdentityGroups']
    rows = []
    for group in groups:
        assert len(group) > 1 and group == sorted(group)
        for row in group:
            assert records[row]['ambiguousIdentity']
            assert records[row]['duplicateGroup'] == f'mpo-identity-row-{group[0]}'
            rows.append(dict(group_first_row=group[0], row=row, points=records[row]['points']))
    assert len(rows) == len({r['row'] for r in rows}) == 314
    assert {r['row'] for r in rows} == {n for n, r in records.items() if r['ambiguousIdentity']}
    assert len(groups) == 149 and len(audit['ambiguousIdentityMunicipalities']) == 35
    assert sum(r['points'] for r in rows if r['row'] != r['group_first_row']) == 270
    write_table('charging-groups.csv', rows)
    print('Charging OK: 314 flagged rows in 149 groups, row numbers and point counts only')


def read_predictions(base, filename):
    with (base / filename).open(encoding='utf-8', newline='') as file:
        for record in csv.DictReader(file):
            if record['scope'] == 'municipality' and int(record['year']) in YEARS:
                yield record


def paired(base):
    assert command('git', '-C', base, 'rev-parse', 'HEAD') == MIGRATION
    folder = base / 'results/migration_2022'
    previous, actuals = {}, {}
    for row in read_predictions(folder, 'backtest_predictions.csv'):
        if row['model'] != 'B2':
            continue
        key = (row['code'], row['year'], row['metric'])
        assert key not in previous and int(row['train_end']) < int(row['year'])
        previous[key] = float(row['prediction'])
        actuals[key] = float(row['actual'])
    assert len(previous) == 354*7*2
    rows = []
    years, places = defaultdict(list), defaultdict(list)
    for result in read_predictions(folder, 'selector_backtest_with_balance.csv'):
        if result['metric'] != 'balance':
            continue
        code, year = result['code'], result['year']
        inc, out = (code, year, 'incoming'), (code, year, 'outgoing')
        baseline = previous[inc] - previous[out]
        selected = float(result['prediction'])
        actual = int(float(result['actual']))
        assert actual == actuals[inc] - actuals[out]
        a, b = abs(baseline-actual), abs(selected-actual)
        row = dict(code=code, name=result['name'], year=int(year), actual=actual,
                   B2_net=baseline, selected_net=selected, B2_error=a, selected_error=b, delta=b-a)
        rows.append(row)
        years[int(year)].append(row)
        places[code].append(row)
    assert len(rows) == 2478 and len(places) == 354
    assert all({r['year'] for r in v} == set(YEARS) for v in places.values())

    def stats(items):
        return {key: round(mean(row[column] for row in items), 8)
                for key, column in (('base', 'B2_error'), ('chosen', 'selected_error'), ('delta', 'delta'))}

    settlements = [dict(code=code, name=items[0]['name'], **stats(items)) for code, items in places.items()]
    settlements.sort(key=lambda t: (t['delta'], t['code']))
    counts = Counter('tie' if abs(t['delta']) < 1e-8 else 'better' if t['delta'] < 0 else 'worse'
                     for t in settlements)
    assert counts == {'better': 166, 'tie': 20, 'worse': 168}
    assert round(stats(rows)['delta'], 6) == -0.082272 and round(stats(years[2021])['delta'], 6) == 1.860496
    whole = stats(rows)['delta']
    # Drop one municipality at a time from the evaluation only. Never retrain.
    adjusted = {s['code']: (whole * len(places) - s['delta']) / (len(places) - 1) for s in settlements}
    assert [code for code, gap in adjusted.items() if gap > 0] == ['567451']
    assert max(map(abs, adjusted.values())) < 0.20 and min(map(abs, adjusted.values())) > 0.0005
    write_table('migration-errors.csv', sorted(rows, key=lambda a: (a['code'], a['year'])))
    write_json('migration-errors.json', dict(counts=counts, overall=stats(rows),
               years=[dict(year=y, **stats(years[y])) for y in YEARS], towns=settlements))
    print('Migration OK: 2,478 pairs, 354 complete seven-year series', dict(counts))


def forecast(base):
    assert command('git', '-C', base, 'rev-parse', 'HEAD') == MIGRATION
    columns = ('code', 'name', 'year', 'incoming', 'outgoing')
    observations = [{k: row[k] for k in columns} for row in read(base, 'data/radar-data.json')['records']
                    if row['year'] in forecasts.YEARS]
    write_table('migration-input.csv', sorted(observations, key=lambda x: (x['code'], x['year'])))
    panel, names = forecasts.read_panel(TABLES)
    with (base / 'hypoteza/data/kraj-rocni-reference.csv').open(encoding='utf-8') as file:
        reference = {int(r['rok']): int(r['migracni_prirustek_kraj']) for r in csv.DictReader(file)}
    assert all(reference[y] == panel[forecasts.REGION][y] for y in forecasts.YEARS)
    results = list(forecasts.evaluate(panel))
    with (TABLES / forecasts.OUTPUT).open('w', encoding='utf-8', newline='') as file:
        forecasts.export(results, file)
    # Net counts only. The two forecasting rules run on the site and in Python.
    write_json('forecast.json', {code: dict(name=names[code], net=[panel[code][y] for y in forecasts.YEARS])
                                 for code in sorted(panel)})
    print('Forecast check:', len(observations), 'inputs,', len(results), 'paired outcomes')


def kitchen(file):
    assert command('git', 'hash-object', file) == KITCHEN_FILE
    report = read(file.parent, file.name)
    assert report['release'] == '1.4.1' and report['modelWeek'] == '2026-11-23'
    scenarios, rows, changes = [], [], []
    for option in report['receiptBranches']:
        packs, status = option['appliedPouches'], option['baselineStatus']
        unit = option['receipt']['lot']['packageSize']
        assert unit == 200 and packs in (8, 12) and status in ('approved', 'draft')
        values = {}
        for plan in ('keep', 'coverage'):
            branch = option[plan]
            counts = branch['counts']
            totals = Counter(m['kind'] for m in branch['meals'])
            assert all(totals[k] == counts[k] for k in ('filled', 'removed', 'changed'))
            assert counts['unchanged'] + counts['changed'] + counts['removed'] == 134
            portions = lambda meal: meal['portions'] if meal else 0
            family = {}
            for h in branch['householdPortions']:
                code = h['householdId']
                meals = [m for m in branch['meals'] if m['household'] == code]
                delta = sum(portions(m['after']) - portions(m['before']) for m in meals)
                assert delta == h['delta'] and h['after'] == h['before'] + delta
                family[code] = [h['before'], h['after']]
                rows.append(dict(packs=packs, status=status, strategy=plan, household=code, before=h['before'],
                                 after=h['after'], difference=delta, recommended=option['recommended']))
                for m in meals:
                    changes.append(dict(packs=packs, status=status, strategy=plan, household=code,
                                        day=m['day'], meal=m['meal'], kind=m['kind'],
                                        before=portions(m['before']), after=portions(m['after'])))
            assert len(family) == 8 and sum(v[0] for v in family.values()) == 297
            assert sum(v[1] for v in family.values()) == branch['portions']
            friday = branch['fridayH02']
            assert sum(line['after'] for line in friday['lines']) == friday['after']
            assert all(line['afterPackages'] * unit == line['after'] for line in friday['lines'])
            lost = [(m['household'], m['day'], m['meal'], portions(m['before']))
                    for m in branch['meals'] if m['kind'] == 'removed']
            expected = [('H03', 'Friday', 'dinner', 3), ('H08', 'Saturday', 'breakfast', 3)]
            assert lost == (expected if plan == 'coverage' and packs == 12 else [])
            values[plan] = dict(portions=branch['portions'], counts=counts, family=family, grams=friday['after'])
        scenarios.append(dict(packs=packs, status=status, recommended=option['recommended'], **values))
    assert len(scenarios) == 4 and len(rows) == 64
    for branch in scenarios:
        assert branch['recommended'] == ('keep' if branch['status'] == 'approved' else 'coverage')
        assert [branch[key]['portions'] for key in ('keep', 'coverage')] == (
            [309, 310] if branch['packs'] == 12 else [305, 305])
    write_table('kitchen-portions.csv', rows)
    write_table('kitchen-changes.csv', changes)
    write_json('kitchen.json', scenarios)
    print('NoKitchen OK: four published branches, eight synthetic households each')


if __name__ == '__main__':
    if len(sys.argv) != 4 or not __debug__:
        sys.exit('Run python3 tools/export-evidence.py ENERGOMAPA_DIR TT_DECIN_DIR KITCHEN_RESULTS_JSON')
    solar(Path(sys.argv[1]))
    charging(Path(sys.argv[1]))
    paired(Path(sys.argv[2]))
    forecast(Path(sys.argv[2]))
    kitchen(Path(sys.argv[3]))
