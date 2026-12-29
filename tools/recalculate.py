"""Recompute eight comparisons from the ten accompanying CSVs, offline.

Python 3.9+. Run python3 recalculate.py or python3 recalculate.py --cs.
Methods, provenance and limits are in README.md. Only standard modules are used.
"""
import csv
from collections import Counter, defaultdict
from datetime import datetime, timedelta, timezone
from pathlib import Path
from statistics import mean, median
import sys

import regional_forecast


def rows(folder, name):
    with (folder / (name + '.csv')).open(encoding='utf-8', newline='') as file:
        return list(csv.DictReader(file))


def solar(folder):
    records = rows(folder, 'solar-population')
    # The country is an aggregate, not a fifteenth region.
    data = {r['code']: r for r in records if r['code'] != 'CZ'}
    assert len(records) == 15 and len(data) == 14
    ranks = {}
    for group in ('known', 'all'):
        rates = {}
        for code, row in data.items():
            kw = float(row['assigned_MW']) * 1000
            rates[code] = kw / int(row[group + '_population_2025'])
            assert abs(float(row[group + '_kW_per_person']) - rates[code]) < 1e-9
        order = sorted(rates, key=rates.get, reverse=True)
        for n, code in enumerate(order, 1):
            assert n == int(data[code][group + '_rank'])
        ranks[group] = [(data[c]['name'], rates[c]) for c in order]
    return ranks


def charging(folder):
    # Simulate keeping only the first source row per ambiguous group.
    groups = defaultdict(dict)
    seen = set()
    for row in rows(folder, 'charging-groups'):
        key, index, points = map(int, (row['group_first_row'], row['row'], row['points']))
        assert index not in seen and index >= key and points >= 0
        seen.add(index)
        groups[key][index] = points
    removed = 0
    different = 0
    for key, group in groups.items():
        assert key == min(group) and len(group) >= 2
        removed += sum(group.values()) - group[key]
        different += int(len(set(group.values())) > 1)
    return len(groups), len(seen), different, len(seen) - len(groups), removed


def migration(folder):
    by_place = defaultdict(dict)
    for row in rows(folder, 'migration-errors'):
        actual = int(row['actual'])
        # Compare absolute errors on the same row, then average the differences.
        base = abs(float(row['B2_net']) - actual)
        selector = abs(float(row['selected_net']) - actual)
        gap = selector - base
        for column, value in [('B2_error', base), ('selected_error', selector), ('delta', gap)]:
            assert abs(value - float(row[column])) < 1e-8
        code, year = row['code'], int(row['year'])
        assert year not in by_place[code]
        by_place[code][year] = gap
    assert len(by_place) == 354
    assert all(set(entries) == set(range(2015, 2022)) for entries in by_place.values())
    gaps = {code: mean(entries.values()) for code, entries in by_place.items()}
    signs = Counter(0 if abs(v) < 1e-8 else 1 if v > 0 else -1 for v in gaps.values())
    # All towns have seven years, so equal weights preserve the pooled mean.
    total = sum(gaps.values())
    without = {c: (total - g) / (len(gaps) - 1) for c, g in gaps.items()}
    return mean(gaps.values()), median(gaps.values()), signs, without


def island(folder):
    cases = rows(folder, 'island-cases')
    assert len(cases) == len({row['case_id'] for row in cases}) == 88
    changes = {}
    for row in cases:
        before, after = (float(row[v + '_reserve_restore_min']) for v in ('F24', 'F24P'))
        gap = round(after - before, 6)
        assert gap == float(row['F24P_minus_F24_min'])
        changes[row['case_id']] = gap
    signs = Counter(0 if g == 0 else 1 if g > 0 else -1 for g in changes.values())
    flags = [sum(r[key] == 'true' for r in cases) for key in ('passed_all_four', 'raw_passed_all_four')]
    return signs, flags


def kitchen(folder):
    updates = rows(folder, 'kitchen-changes')
    weekly = rows(folder, 'kitchen-portions')
    assert len(weekly) == 64
    def key(r):
        return int(r['packs']), r['status'], r['strategy']

    delta, removals = Counter(), defaultdict(list)
    for row in updates:
        change = int(row['after']) - int(row['before'])
        delta[key(row), row['household']] += change
        if row['kind'] == 'removed':
            removals[key(row)].append((row['household'], row['day'], row['meal'], -change))
    totals, baseline = Counter(), Counter()
    seen = set()
    for row in weekly:
        pair = (key(row), row['household'])
        assert pair not in seen
        seen.add(pair)
        before, after = int(row['before']), int(row['after'])
        assert after - before == int(row['difference']) == delta[pair]
        baseline[key(row)] += before
        totals[key(row)] += after
    assert set(delta) <= seen and len(totals) == 8 and set(baseline.values()) == {297}
    return totals, removals


def clocks(folder):
    """Compare local clock readings as shown to a reader, separate from elapsed UTC."""
    records = rows(folder, 'flight-stops')
    assert len(records) == len({row['geonameid'] for row in records}) == 1014
    start = datetime(2026, 12, 24, 5, tzinfo=timezone.utc)
    times, places, changed = [[], []], [], []
    last = 0
    for i, row in enumerate(records, 1):
        sec = int(row['elapsed_s'])
        assert int(row['stop']) == i and last < sec < 27 * 3600
        at = start + timedelta(seconds=sec)
        assert at.strftime('%Y-%m-%dT%H:%M:%SZ') == row['utc']
        last = sec
        offsets = [int(row['offset_' + edition + '_min']) for edition in ('2026e', '2026f')]
        if offsets[0] != offsets[1]:
            changed.append(row['place'])
        for series, offset in zip(times, offsets):
            wall = at.astimezone(timezone(timedelta(minutes=offset))).replace(tzinfo=None)
            assert wall.date() == start.date() and 18 <= wall.hour < 23
            series.append(wall)
        places.append([row['place'], row['country_code'], sec, *offsets])
    counts = [sum(a > b for a, b in zip(series, series[1:])) for series in times]
    return counts, changed, places


def messages(folder):
    # Rebuild by label so the physical order of the CSV rows never matters.
    data = {}
    for row in rows(folder, 'message-counts'):
        key = (row['stage'], row['annotation'], row['outcome'])
        count = int(row['count'])
        assert key not in data and count >= 0
        data[key] = count
    classes = ('ham', 'spam', 'smishing')
    panels = {}
    for stage in ('labels', 'threshold', 'policy'):
        annotations = classes if stage == 'labels' else ('other', 'smishing')
        outcomes = classes if stage == 'labels' else ('review', 'alert')
        matrix = [[data.pop((stage, name, result)) for result in outcomes] for name in annotations]
        assert sum(map(sum, matrix)) == 880 and sum(matrix[-1]) == 88
        panels[stage] = matrix
    assert not data
    labels = panels['labels']
    supports = [sum(row) for row in labels]
    predictions = [sum(col) for col in zip(*labels)]
    assert supports == [726, 66, 88] and predictions == [733, 64, 83]
    # F1 = 2 TP / (2 TP + FN + FP) for each of the three classes.
    scores = [2 * labels[i][i] / (supports[i] + predictions[i]) for i in range(len(labels))]
    return panels, scores, mean(scores), max(supports) / sum(supports)


def report(folder, cs):
    def t(en, cz):
        return cz if cs else en

    def local(value):
        return value.replace('.', ',') if cs else value

    def show_counts(values):
        return ' / '.join(str(values[s]) for s in (-1, 0, 1))

    for group, order in solar(folder).items():
        unit = t('kW per resident', 'kW na osobu')
        label = t('Covered population', 'Obyvatelé území s údajem') if group == 'known' else t('Full population', 'Všichni obyvatelé')
        name, value = order[0]
        print(f'{label} → {name} · {local(format(value, ".3f"))} {unit}')

    groups, flagged, mixed, lost, points = charging(folder)
    print(t('Charging · groups / flagged rows / groups with different point counts',
            'Dobíjení · skupiny / označené řádky / skupiny s různými počty bodů'), groups, '/', flagged, '/', mixed)
    print(t('Keep first · rows / points discarded', 'Ze skupiny zůstane první · ztráta řádků / bodů'), lost, '/', points)

    average, middle, signs, exclusions = migration(folder)
    print(t('Municipal error · lower / same / higher', 'Chyba v obci · nižší / stejná / vyšší'), show_counts(signs))
    print(t('Mean, median, mean without Bílina', 'Průměr, medián, průměr bez Bíliny'),
          local(f'{average:+.6f} / {middle:.6f} / {exclusions["567451"]:+.6f}'))
    print(t('Exclusions that reverse the sign', 'Kódy obcí, jejichž vynechání obrátí znaménko'),
          ', '.join(c for c, value in exclusions.items() if value * average < 0))

    estimates = regional_forecast.run(folder)
    print(t('Follow-up · MAE in people · previous / 3-year mean',
            'Nový rozbor · průměrná absolutní chyba v osobách · minulý rok / průměr tří let'))
    for year in regional_forecast.TARGETS:
        left, right = regional_forecast.mae(estimates, [year])
        print(year, local(f'{float(left):.6f} / {float(right):.6f}'))
    for area in (False, True):
        left, right = regional_forecast.mae(estimates, regional=area)
        label = t('Region', 'Kraj') if area else t('Municipalities', 'Obce')
        print(label, local(f'{float(left):.6f} / {float(right):.6f}'))

    outcomes, (final, raw) = island(folder)
    print(t('Reserve restoration · faster / same / slower', 'Obnova rezervy · rychleji / stejně / pomaleji'), show_counts(outcomes))
    print(t('Evaluated / raw passes', 'Úspěchy po vyhodnocení / původní příznak'), final, '/', raw)
    totals, cancelled = kitchen(folder)
    for packs in (8, 12):
        keep = totals[packs, 'approved', 'keep']
        plan = totals[packs, 'approved', 'coverage']
        lost = cancelled[packs, 'approved', 'coverage']
        print(packs, t('packs · keep / replan', 'balení · zachovat / přeplánovat'), keep, '/', plan,
              t('· meals removed', '· odebraná jídla'), len(lost))

    counts, changed, _ = clocks(folder)
    print(t('Local clock moves back · IANA 2026e / 2026f',
            'Kroky zpět v místním čase · IANA 2026e / 2026f'), counts[0], '/', counts[1])
    print(t('Changed arrivals', 'Změněné přílety'), ', '.join(changed))

    panels, _, macro, majority = messages(folder)
    for stage, matrix in panels.items():
        name = {'labels': t('Model', 'Model'), 'threshold': t('Score threshold', 'Hranice skóre'),
                'policy': t('App without a language hint', 'Aplikace bez údaje o jazyce')}[stage]
        matches = matrix[-1][-1]
        selected = sum(row[-1] for row in matrix)
        print(name, t('· matches among 88 labelled', '· shody z 88 označených'), matches,
              t('· matches among selections', '· shody ve výběru'),
              f'{matches}/{selected}' if selected else t('undefined (no alerts)', 'nelze určit (žádná varování)'))
    print(t('Model · macro-F1', 'Model · macro-F1'), local(f'{macro:.6f}'),
          t('· majority baseline accuracy', '· podíl shod při volbě většinové třídy'), local(f'{majority:.1%}'))


if __name__ == '__main__':
    if not __debug__ or sys.argv[1:] not in ([], ['--cs']):
        sys.exit('python3 recalculate.py [--cs]')
    report(Path(__file__).resolve().parent, '--cs' in sys.argv)
