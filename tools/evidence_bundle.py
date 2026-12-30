"""Create and verify the small offline teaching archive. No network or third-party packages."""
import csv
import json
from io import StringIO
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

import recalculate
import regional_forecast as forecasts

TOOLS = Path(__file__).resolve().parent
APP = TOOLS.parent / 'tym-trampolin-astro'
NAME = 'reproduce.zip'


def source(name):
    return json.loads((APP / ('src/data/' + name + '.json')).read_text(encoding='utf-8'))


def write_message_counts(folder):
    # Rows are source annotations. The first stage predicts three labels.
    # Later stages have only aggregate alert counts, so the two other labels
    # are pooled. Counts at different stages refer to the same test split.
    classes = ('ham', 'spam', 'smishing')
    with (folder / 'message-counts.csv').open('w', newline='', encoding='utf-8') as file:
        writer = csv.writer(file, lineterminator='\n')
        writer.writerow(['stage', 'annotation', 'outcome', 'count'])
        for stage, matrix in source('message-counts').items():
            labels = classes if stage == 'labels' else ('other', 'smishing')
            results = classes if stage == 'labels' else ('review', 'alert')
            for label, row in zip(labels, matrix):
                for outcome, n in zip(results, row):
                    writer.writerow([stage, label, outcome, n])


def contents(folder):
    files = {name + '.csv': folder / (name + '.csv') for name in
             ('solar-population', 'charging-groups', 'island-cases', 'migration-errors',
              'migration-input', 'migration-forecasts', 'kitchen-portions', 'kitchen-changes', 'flight-stops', 'message-counts')}
    files.update({'README.md': TOOLS / 'portfolio/reproduction.md', 'recalculate.py': TOOLS / 'recalculate.py',
                  'regional_forecast.py': TOOLS / 'regional_forecast.py', 'check_workbooks.py': TOOLS / 'check_workbooks.py',
                  'czso-workbooks.json': TOOLS / 'portfolio/czso-workbooks.json'})
    return files


def check(folder):
    with ZipFile(folder / NAME) as archive:
        files = contents(folder)
        assert archive.testzip() is None and archive.namelist() == list(files)
        for name, file in files.items():
            assert archive.read(name) == file.read_bytes(), 'Rebuild reproduce.zip after changing ' + name

    # Check display inputs against independent arithmetic on the reader's files.
    top = recalculate.solar(folder)
    assert round(top['known'][0][1], 3) == 0.602 and round(top['all'][0][1], 3) == 0.533
    areas = source('solar-population')
    atlas = {row['id']: row for row in source('energy')['figures']}
    with (folder / 'solar-population.csv').open(encoding='utf-8') as file:
        for record in csv.DictReader(file):
            code = record['code']
            assert record['name'] == atlas[code]['name']
            assert float(record['assigned_MW']) == atlas[code]['stats'][1]['value']
            assert int(record['known_areas']) == atlas[code]['stats'][1]['available']
            assert int(record['areas']) == atlas[code]['count']
            for group in ('known', 'all'):
                assert int(record[group + '_population_2025']) == areas[code][group]
                assert record[group + '_rank'] == str(areas[code][group + 'Rank'] or '')

    charging = recalculate.charging(folder)
    assert charging == (149, 314, 18, 165, 270)
    example = [r for r in recalculate.rows(folder, 'charging-groups') if r['group_first_row'] == '8']
    assert [(int(r['row']), int(r['points'])) for r in example] == [(8, 1), (14, 2), (1273, 2), (3292, 2)]

    delta, median, signs, exclusions = recalculate.migration(folder)
    pairs = source('migration-errors')
    assert abs(delta - pairs['overall']['delta']) < 1e-8 and abs(median) < 1e-8
    assert (signs[-1], signs[0], signs[1]) == (166, 20, 168)
    assert [code for code, gap in exclusions.items() if gap > 0] == ['567451']
    assert len(pairs['towns']) == len(exclusions)
    for row in pairs['towns']:
        assert abs((delta * 354 - row['delta']) / 353 - exclusions[row['code']]) < 1e-8

    counts, flags = recalculate.island(folder)
    assert (counts[-1], counts[0], counts[1]) == (9, 76, 3) and flags == [88, 85]
    changed = {row['id']: row for row in source('island-results')['changed']}
    for row in recalculate.rows(folder, 'island-cases'):
        gap = float(row['F24P_minus_F24_min'])
        assert gap == changed.get(row['case_id'], {}).get('delta', 0)
        if gap:
            area = changed[row['case_id']]
            assert [float(row[v + '_reserve_restore_min']) for v in ('F24', 'F24P')] == [area['before'], area['after']]

    series, names = forecasts.read_panel(folder)
    assert source('forecast') == {code: {'name': names[code], 'net': [years[y] for y in forecasts.YEARS]}
                                  for code, years in series.items()}
    predictions = list(forecasts.evaluate(series))
    copy = StringIO()
    forecasts.export(predictions, copy)
    assert (folder / forecasts.OUTPUT).read_text(encoding='utf-8') == copy.getvalue()
    previous, average = [round(float(x), 6) for x in forecasts.mae(predictions)]
    assert [previous, average] == [25.348399, 19.921532]
    assert [round(float(x), 6) for x in forecasts.mae(predictions, regional=True)] == [5505.333333, 4633.777778]
    assert [min(range(2), key=forecasts.mae(predictions, [year]).__getitem__) for year in forecasts.TARGETS] == [1, 0, 0]

    steps, changes, plan = recalculate.clocks(folder)
    assert steps == [88, 90] and changes == ['Havana', 'Santiago de Cuba']
    assert source('flight') == plan
    assert sum(1 for row in plan if row[2] >= 19 * 3600) == 217

    matrices, scores, macro, majority = recalculate.messages(folder)
    assert matrices == source('message-counts')
    assert [round(f, 6) for f in scores] == [0.986977, 0.738462, 0.865497]
    assert round(macro, 6) == 0.863645 and majority == 0.825
    assert matrices['threshold'] == [[785, 7], [20, 68]]
    assert matrices['policy'] == [[792, 0], [88, 0]]

    totals, removed = recalculate.kitchen(folder)
    decisions = {(item['packs'], item['status']): item for item in source('kitchen')}
    for (packs, status, strategy), n in totals.items():
        branch = decisions[packs, status][strategy]
        assert n == branch['portions']
        losses = removed[packs, status, strategy]
        assert len(losses) == branch['counts']['removed']
        if losses:
            assert losses == [('H03', 'Friday', 'dinner', 3), ('H08', 'Saturday', 'breakfast', 3)]
    for row in recalculate.rows(folder, 'kitchen-portions'):
        result = decisions[int(row['packs']), row['status']]
        assert result['recommended'] == row['recommended']
        assert result[row['strategy']]['family'][row['household']] == [int(row['before']), int(row['after'])]


    # The current journal's machine-readable figures must equal the actual rerun.
    regions = recalculate.rows(folder, 'solar-population')
    country = next(row for row in regions if row['code'] == 'CZ')

    def leader(group):
        label, value = top[group][0]
        code = next(row['code'] for row in regions if row['name'] == label)
        return dict(region=code, value=round(value, 3))

    alerts = sum(row[1] for row in matrices['policy'])
    return {
        'solar': dict(unit='kW/person', digits=3, known=leader('known'), all=leader('all'),
                      missingAreas=int(country['areas']) - int(country['known_areas'])),
        'charging': dict(zip(['groups', 'rows', 'mixed', 'discardedRows', 'discardedPoints'], charging)),
        'municipal-errors': dict(unit='people', difference='selected − B2', mean=round(delta, 6),
                                 median=round(median, 6), without567451=round(exclusions['567451'], 6),
                                 lower=signs[-1], same=signs[0], higher=signs[1]),
        'rolling-forecast': dict(unit='people', previous=previous, average=average,
                                 municipalRows=len(predictions)-len(forecasts.TARGETS), regionalRows=len(forecasts.TARGETS)),
        'reserve': dict(faster=counts[-1], same=counts[0], slower=counts[1], evaluated=flags[0], raw=flags[1]),
        'servings': dict(packs=12, keep=totals[12, 'approved', 'keep'], replan=totals[12, 'approved', 'coverage'],
                         mealsRemoved=len(removed[12, 'approved', 'coverage'])),
        'clocks': {'stops': len(plan), 'transitions': len(plan)-1, '2026e': steps[0], '2026f': steps[1]},
        'sms': dict(labelled=sum(matrices['labels'][-1]), matches=matrices['labels'][-1][-1],
                    selected=sum(row[-1] for row in matrices['labels']), thresholdMatches=matrices['threshold'][-1][-1],
                    policyAlerts=alerts, policyPrecision=matrices['policy'][-1][-1]/alerts if alerts else None,
                    macroF1=round(macro, 6)),
    }


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Assertions must be enabled.')
    destination = APP / 'public/media/portfolio'
    write_message_counts(destination)
    with ZipFile(destination / NAME, 'w') as archive:
        for name, file in contents(destination).items():
            info = ZipInfo(name, date_time=(2026, 12, 29, 0, 0, 0))
            info.external_attr = 0o100644 << 16
            archive.writestr(info, file.read_bytes(), compress_type=ZIP_DEFLATED)
    check(destination)
    print('Verified eight recalculations and fifteen files in', NAME)
