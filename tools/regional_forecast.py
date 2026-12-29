"""One-year forecasts from historical net migration. No training or network calls.

Read migration-input.csv alongside this file. To re-create migration-forecasts.csv
in a new location, run python3 regional_forecast.py > my-forecasts.csv.
See README.md for data credit, study date, design and limitations.
"""
import csv
from collections import defaultdict
from fractions import Fraction
from pathlib import Path
import sys

INPUT = 'migration-input.csv'
OUTPUT = 'migration-forecasts.csv'
YEARS = tuple(range(2020, 2026))
TARGETS = YEARS[3:]
REGION = 'CZ042'


def read_panel(folder):
    """Use only the six calendar years needed to make and evaluate these forecasts."""
    panel = defaultdict(dict)
    names = {}
    with (folder / INPUT).open(newline='', encoding='utf-8') as file:
        for record in csv.DictReader(file):
            code, year = record['code'], int(record['year'])
            assert code.isdigit() and len(code) == 6 and year not in panel[code]
            assert names.setdefault(code, record['name']) == record['name']
            incoming, outgoing = int(record['incoming']), int(record['outgoing'])
            assert min(incoming, outgoing) >= 0
            panel[code][year] = incoming - outgoing
    assert len(panel) == 354
    assert all(sorted(annual) == list(YEARS) for annual in panel.values())
    # Net movements between two municipalities in the region cancel in this sum.
    total = {year: sum(annual[year] for annual in panel.values()) for year in YEARS}
    panel[REGION] = total
    names[REGION] = 'Ústecký kraj'
    return panel, names


def evaluate(panel):
    """Advance the origin one year at a time. Never use target values in forecasts."""
    for code in sorted(panel):
        series = panel[code]
        for year in TARGETS:
            last = series[year - 1]
            window = [series[y] for y in range(year - 3, year)]
            avg = Fraction(sum(window), 3)
            actual = series[year]
            yield dict(code=code, year=year, history_start=year - 3, history_end=year - 1,
                       actual=actual, previous=last, mean3=avg,
                       abs_previous=abs(last - actual), abs_mean3=abs(avg - actual))


def mae(results, years=TARGETS, regional=False):
    selected = [r for r in results if (r['code'] == REGION) == regional and r['year'] in years]
    assert len(selected) == len(years) * (1 if regional else 354) and selected
    return tuple(Fraction(sum(row[key] for row in selected), len(selected))
                 for key in ('abs_previous', 'abs_mean3'))


def export(results, file):
    # Decimal rounding is solely for the table. All calculations above are exact.
    writer = csv.DictWriter(file, fieldnames=results[0].keys(), lineterminator='\n')
    writer.writeheader()
    for row in results:
        writer.writerow({k: format(float(v), '.9f') if isinstance(v, Fraction) else v
                         for k, v in row.items()})


def run(folder):
    if not __debug__:
        raise RuntimeError('Assertions must be enabled.')
    return list(evaluate(read_panel(folder)[0]))


if __name__ == '__main__':
    export(run(Path(__file__).resolve().parent), sys.stdout)
