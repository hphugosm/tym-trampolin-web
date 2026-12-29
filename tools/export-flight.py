"""Rebuild the clock comparison from three pinned, public files. Python 3.9+, zic.
Run from the root as described in docs/portfolio-data.md. No network or JS execution.
"""
import csv
from datetime import datetime, timedelta, timezone
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
import subprocess
import sys
import tarfile
from tempfile import TemporaryDirectory
from zoneinfo import ZoneInfo

APP = Path(__file__).resolve().parents[1] / 'tym-trampolin-astro'
BUNDLE = 'c81c641224959f982dc581d64d6b0f0bafe452cce23521634068e6bc18ef355b'
VERSIONS = {
    '2026e': 'b26882805f26aac59d5b222978e6580484b834ccdc98be89df2f05a6dc53a652',
    '2026f': '01b4a91cec5167ed48c11e8ab78f2048cead78ce94b0cafcad0ae8c5a3044d3d',
}
REGIONS = 'africa antarctica asia australasia europe northamerica southamerica etcetera backward'.split()


def pinned(path, checksum):
    content = path.read_bytes()
    if sha256(content).hexdigest() != checksum:
        raise ValueError(f'Unexpected revision of {path.name}. Check the documented release.')
    return content


def offsets(path, edition, arrivals):
    """Compile each IANA distribution in isolation. Never use the host's default time zone."""
    raw = pinned(path / f'tzdata{edition}.tar.gz', VERSIONS[edition])
    with TemporaryDirectory() as work:
        scratch = Path(work)
        with tarfile.open(fileobj=BytesIO(raw), mode='r:gz') as archive:
            assert archive.extractfile('version').read().decode().strip() == edition
            for source in REGIONS:
                (scratch / source).write_bytes(archive.extractfile(source).read())
        subprocess.run(['zic', '-d', 'zones', *REGIONS], cwd=scratch, check=True)
        for row, at in arrivals:
            with (scratch / 'zones' / row['tz']).open('rb') as binary:
                zone = ZoneInfo.from_file(binary)
            local = at.astimezone(zone)
            assert local.date().isoformat() == '2026-12-24' and 18 <= local.hour < 23
            delta = local.utcoffset().total_seconds()
            assert delta % 60 == 0
            yield int(delta // 60)


def extract(path):
    source = pinned(path / 'index-Ct3dpGv4.js', BUNDLE).decode()
    start = datetime(2026, 12, 24, 5, tzinfo=timezone.utc)
    assert 'flightStartUtc:`2026-12-24T05:00:00Z`' in source
    assert 'flightEndUtc:`2026-12-25T08:00:00Z`' in source
    # The public release embeds the ordered itinerary as a literal JSON array.
    route, _ = json.JSONDecoder().raw_decode(source[source.index('[{"id":4030939,'):])
    assert len(route) == len(set(r['id'] for r in route)) == 1014
    assert all(0 < a['sec'] < b['sec'] < 27 * 3600 for a, b in zip(route, route[1:]))
    arrivals = [(row, start + timedelta(seconds=row['sec'])) for row in route]
    earlier, later = [list(offsets(path, edition, arrivals)) for edition in VERSIONS]
    assert [i for i, pair in enumerate(zip(earlier, later), 1) if pair[0] != pair[1]] == [828, 898]
    data = []
    for i, ((row, at), old, new) in enumerate(zip(arrivals, earlier, later), 1):
        assert row['name'][:1] not in '+-=@' and not any(c in row['name'] for c in '\n\r\t')
        data.append([i, row['id'], row['name'], row['cc'], row['tz'], row['sec'],
                     at.strftime('%Y-%m-%dT%H:%M:%SZ'), old, new])
    return data


if __name__ == '__main__':
    if len(sys.argv) != 2 or not __debug__:
        sys.exit('Usage: python3 tools/export-flight.py DIRECTORY_OF_PUBLIC_INPUTS')
    rows = extract(Path(sys.argv[1]))
    with (APP / 'public/media/portfolio/flight-stops.csv').open('w', encoding='utf-8', newline='') as file:
        out = csv.writer(file, lineterminator='\n')
        out.writerow(['stop', 'geonameid', 'place', 'country_code', 'time_zone', 'elapsed_s', 'utc',
                      'offset_2026e_min', 'offset_2026f_min'])
        out.writerows(rows)
    compact = [[r[2], r[3], r[5], r[7], r[8]] for r in rows]
    (APP / 'src/data/flight.json').write_text(json.dumps(compact, ensure_ascii=False, separators=(',', ':')) + '\n',
                                              encoding='utf-8')
    print('Compared both IANA releases across', len(rows), 'published story stops.')
