"""Optional offline check of the seven original CZSO spreadsheets.

Usage after unzipping the evidence: python3 check_workbooks.py PATH_TO_SEVEN_XLSX
The file czso-workbooks.json lists the original URLs for the 29 Dec 2026 check.
Only the pinned workbooks are parsed. No requests are issued by this script.
"""
import csv
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
import sys
import xml.etree.ElementTree as ET
from zipfile import ZipFile


def worksheet(path, entry):
    # The archive is a specific release with known columns, not a generic XLSX reader.
    raw = (path / entry['file']).read_bytes()
    if len(raw) != entry['bytes'] or sha256(raw).hexdigest() != entry['sha256']:
        raise ValueError(f"{entry['file']} has changed. Check the source revision before comparing.")
    with ZipFile(BytesIO(raw)) as book:
        strings = [''.join(cell.itertext()) for cell in ET.fromstring(book.read('xl/sharedStrings.xml'))]
        rows = ET.fromstring(book.read('xl/worksheets/sheet1.xml')).findall('.//{*}row')
        for row in rows[1:]:
            result = {}
            for cell in row:
                name = cell.get('r').rstrip('0123456789')
                value = cell.findtext('{*}v', '')
                result[name] = strings[int(value)] if cell.get('t') == 's' else value
            yield result


def compare(folder, inputs, manifest):
    with inputs.open(encoding='utf-8', newline='') as file:
        expected = {(r['code'], r['year']): (int(r['incoming']), int(r['outgoing']))
                    for r in csv.DictReader(file)}
    assert len(expected) == 354 * 6
    seen = set()
    for entry in json.loads(manifest.read_text(encoding='utf-8')):
        counts = 0
        for row in worksheet(folder, entry):
            key = row.get('B'), row.get('A')
            if key not in expected:
                continue
            assert key not in seen, key
            # A dash in these statistical count columns denotes zero. Fail on blanks.
            incoming, outgoing, net = (0 if row[k] == '-' else int(row[k]) for k in ('H', 'I', 'K'))
            assert expected[key] == (incoming, outgoing) and net == incoming - outgoing, key
            seen.add(key)
            counts += 1
        print(entry['file'], counts)
    assert seen == set(expected), 'Missing rows in the source files'
    print('Matched all', len(seen), 'municipality-years, arrivals, departures and net balances.')


if __name__ == '__main__':
    if len(sys.argv) != 2 or not __debug__:
        sys.exit('Usage: python3 check_workbooks.py PATH_TO_SEVEN_XLSX')
    here = Path(__file__).resolve().parent
    if (here / 'czso-workbooks.json').exists():
        compare(Path(sys.argv[1]), here / 'migration-input.csv', here / 'czso-workbooks.json')
    else:
        compare(Path(sys.argv[1]), here.parent / 'tym-trampolin-astro/public/media/portfolio/migration-input.csv',
                here / 'portfolio/czso-workbooks.json')
