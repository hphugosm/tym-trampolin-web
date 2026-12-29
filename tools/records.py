"""Create append-only, bilingual snapshots of the portfolio analyses. Offline only."""
import argparse
from datetime import date
from hashlib import sha256
import json
from pathlib import Path
import re
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit
from zipfile import ZipFile

import evidence_bundle as evidence
from security.release import inspect_content

PUBLIC = evidence.APP / 'public'
ROOT = PUBLIC / 'research'
BASIS = {'code', 'competition', 'artifact', 'mixed', 'private', 'reported', 'publication'}


def require(ok, label):
    if not ok:
        raise ValueError(f'Check research record: {label}')


def encode(data):
    return (json.dumps(data, indent=2, ensure_ascii=False, allow_nan=False) + '\n').encode()


def digest(data):
    return sha256(data).hexdigest()


def bilingual(pair):
    return isinstance(pair, dict) and set(pair) == {'en', 'cs'} and all(
        isinstance(s, str) and s.strip() for s in pair.values())


def identifiers(rows):
    names = [row['id'] for row in rows]
    require(len(names) == len(set(names)) and all(re.fullmatch('[a-z][a-z0-9-]*', n) for n in names),
            'missing or repeated identifier')
    return set(names)


def public_url(href):
    url = urlsplit(href)
    return (not url.username and not url.password and
            ((url.scheme == 'https' and url.hostname) or (href.startswith('/') and not href.startswith('//'))))


def validate(data, previous, results=None):
    require(set(data) == {'schema', 'edition', 'recorded', 'previous', 'mode', 'change', 'production',
                          'entries', 'checks', 'archive'}, 'document fields')
    require(data['schema'] == 1 and data['mode'] == 'retrospective', 'scope of edition')
    day = date.fromisoformat(data['recorded']).isoformat()
    require(re.fullmatch(day + r'-v[1-9]\d*', data['edition']) and data['previous'] == previous, 'edition lineage')
    require(bilingual(data['change']), 'change summary')
    production = data['production']
    require(set(production) == {'agent', 'review', 'direction', 'autonomous', 'illustration', 'verification'}
            and production['agent'].strip(), 'production credit')
    for key in ('direction', 'autonomous', 'illustration', 'verification'):
        require(bilingual(production[key]), key)
    review = production['review']
    if review is not None:
        require(set(review) == {'date', 'scope', 'url'} and bilingual(review['scope']) and
                date.fromisoformat(review['date']).isoformat() <= day and public_url(review['url']),
                'public review needs dated scope and source')
    entries = identifiers(data['entries'])
    for item in data['entries']:
        require(set(item) == {'id', 'title', 'period', 'basis', 'student', 'assistance', 'addition', 'references'},
                item['id'])
        require(item['basis'] in BASIS and all(bilingual(item[k]) for k in ('title','period','student','addition')),
                item['id'])
        require(item['assistance'] is None or bilingual(item['assistance']), item['id'])
        require(item['references'] or item['basis'] in ('reported', 'private'), item['id'])
        for source in item['references']:
            require(set(source) == {'label', 'href'} and bilingual(source['label']) and public_url(source['href']),
                    item['id'] + ' source')
    check_ids = identifiers(data['checks'])
    tables = set()
    for test in data['checks']:
        key = test['id']
        require(set(test) == {'id', 'entry', 'guide', 'inputs', 'title', 'method', 'result', 'limit', 'metrics'}, key)
        require(test['entry'] in entries and test['inputs'] and test['guide'] and test['metrics'], key)
        require(all(bilingual(test[f]) for f in ('title', 'method', 'result', 'limit')), key)
        tables.update(test['inputs'])
        if results is not None:
            require(test['metrics'] == results.get(key), key + ' numerical result')
    require(tables == {name for name in data['archive']['files'] if name.endswith('.csv')}, 'table coverage')
    if results is not None:
        require(check_ids == set(results), 'calculation coverage')
    inspect_content('record.json', encode(data))


def package_info(archive):
    with ZipFile(archive) as z:
        return {'sha256': digest(archive.read_bytes()),
                'files': {name: digest(z.read(name)) for name in sorted(z.namelist())}}


def read_index(root):
    return json.loads((root / 'index.json').read_text(encoding='utf-8'))


def verify(public, results=None):
    root = public / 'research'
    index = read_index(root)
    require(index and set(p.name for p in root.iterdir()) == set(index) | {'index.json'}, 'unlisted edition')
    previous = None
    last = next(reversed(index))
    for edition, fingerprint in index.items():
        require(re.fullmatch(r'\d{4}-\d\d-\d\d-v[1-9]\d*', edition), 'edition format')
        folder = root / edition
        require(set(p.name for p in folder.iterdir()) == {'record.json', 'checks.zip'}, 'edition inventory')
        source = (folder / 'record.json').read_bytes()
        record = json.loads(source)
        require(record['edition'] == edition and digest(source) == fingerprint, 'edition checksum ' + edition)
        require(record['archive'] == package_info(folder / 'checks.zip'), 'archive checksum ' + edition)
        validate(record, previous, results if edition == last else None)
        previous = edition
    require((public / 'media/portfolio/reproduce.zip').read_bytes() == (root / last / 'checks.zip').read_bytes(),
            'the current analysis changed, prepare a new edition')
    print(f"PASS {len(index)} research edition(s), {len(record['entries'])} credits, {len(record['checks'])} checks.")


def freeze(draft, root=ROOT, public=PUBLIC):
    """Append a record and its exact offline package. Never replace a released edition."""
    data = json.loads(draft.read_text(encoding='utf-8'))
    index = read_index(root) if (root / 'index.json').exists() else {}
    key = data['edition']
    require(key not in index, 'edition exists, issue a correction as a new version')
    if index:
        last = next(reversed(index))
        require(data['recorded'] >= last[:10], 'date precedes previous edition')
    folder = public / 'media/portfolio'
    package = folder / evidence.NAME
    data['archive'] = package_info(package)
    validate(data, next(reversed(index), None), evidence.check(folder))
    encoded = encode(data)
    root.mkdir(exist_ok=True, parents=True)
    with TemporaryDirectory(dir=root) as tmp:
        temp = Path(tmp)
        stage = temp / key
        stage.mkdir()
        (stage / 'record.json').write_bytes(encoded)
        (stage / 'checks.zip').write_bytes(package.read_bytes())
        index[key] = digest(encoded)
        (temp / 'index.json').write_bytes(encode(index))
        require(not (root / key).exists(), 'edition directory already exists')
        stage.rename(root / key)
        (temp / 'index.json').replace(root / 'index.json')
    print('Prepared local edition', key, digest(encoded))


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Assertions must be enabled.')
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--freeze', type=Path, help='local reviewed draft JSON, new version only')
    args = parser.parse_args()
    if args.freeze:
        freeze(args.freeze)
    verify(PUBLIC, evidence.check(PUBLIC / 'media/portfolio'))
