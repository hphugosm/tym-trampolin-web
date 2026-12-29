"""Create append-only, bilingual snapshots of the portfolio analyses. Offline only."""
import argparse
from datetime import date
from hashlib import sha256
from ipaddress import ip_address
import json
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory
from urllib.parse import parse_qsl, urlsplit
from zipfile import ZipFile

import evidence_bundle as evidence
from security.release import inspect_content

PUBLIC = evidence.APP / 'public'
ROOT = PUBLIC / 'research'
DRAFTS = evidence.APP.parent / 'review-research'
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
    if not isinstance(href, str) or re.search(r'[\s\\\x00-\x1f]', href):
        return False
    url = urlsplit(href)
    # Research links are permanent public locations. Never export private sharing credentials.
    for name, _ in parse_qsl(url.query, keep_blank_values=True):
        if re.search(r'(?:^|[-_])(?:key|api_?key|token|password|signature|secret|credential|auth|sig)$',
                     name, re.I):
            return False
    if href.startswith('/'):
        return not href.startswith('//')
    if url.scheme != 'https' or not url.hostname or url.username is not None or url.password is not None:
        return False
    host = url.hostname.rstrip('.')
    if not host or '.' not in host or host.endswith(('.localhost', '.local', '.internal')):
        return False
    try:
        return ip_address(host).is_global
    except ValueError:
        return bool(re.fullmatch(r'[a-z0-9.-]+\.[a-z][a-z0-9-]+', host))


def next_key(day, previous):
    require(date.fromisoformat(day).isoformat() == day and (not previous or day >= previous[:10]),
            'use YYYY-MM-DD on or after the last edition')
    number = int(previous.split('-v')[1]) + 1 if previous and day == previous[:10] else 1
    return f'{day}-v{number}'


def validate(data, previous, results=None):
    require(set(data) == {'schema', 'edition', 'recorded', 'previous', 'mode', 'change', 'production',
                          'entries', 'checks', 'archive'}, 'document fields')
    require(data['schema'] == 1 and data['mode'] == 'retrospective', 'scope of edition')
    day = date.fromisoformat(data['recorded']).isoformat()
    require(data['recorded'] == day and data['edition'] == next_key(day, previous)
            and data['previous'] == previous, 'edition lineage')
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
    guides, tables = set(), set()
    for test in data['checks']:
        key = test['id']
        require(set(test) == {'id', 'entry', 'guide', 'inputs', 'title', 'method', 'result', 'limit', 'metrics'}, key)
        require(test['entry'] in entries and isinstance(test['metrics'], dict) and test['metrics'], key)
        require(re.fullmatch(r'\d{2,}[a-z]?', test['guide']) and test['guide'] not in guides, key + ' guide')
        guides.add(test['guide'])
        require(isinstance(test['inputs'], list) and test['inputs']
                and len(set(test['inputs'])) == len(test['inputs']), key + ' inputs')
        require(all(bilingual(test[f]) for f in ('title', 'method', 'result', 'limit')), key)
        tables.update(test['inputs'])
        if results is not None:
            require(test['metrics'] == results.get(key), key + ' numerical result')
    require(tables == {name for name in data['archive']['files'] if name.endswith('.csv')}, 'table coverage')
    if results is not None:
        require(check_ids == set(results), 'calculation coverage')
    inspect_content('record.json', encode(data))


def check_guide(archive, tests):
    """Match both language sections to the tables in this edition, even across renames."""
    with ZipFile(archive) as z:
        guide = z.read('README.md').decode('utf-8')
    sections = re.split(r'^### (\d{2,}[a-z]?) [^\n]*', guide, flags=re.MULTILINE)
    for test in tests:
        matches = [body for code, body in zip(sections[1::2], sections[2::2]) if code == test['guide']]
        require(len(matches) == 2 and all(all(f'`{name}`' in block for name in test['inputs'])
                                          for block in matches), 'guide sections for ' + test['id'])


def package_info(archive):
    with ZipFile(archive) as z:
        return {'sha256': digest(archive.read_bytes()),
                'files': {name: digest(z.read(name)) for name in sorted(z.namelist())}}


def unique_fields(pairs):
    mapping = dict(pairs)
    require(len(mapping) == len(pairs), 'duplicate JSON field')
    return mapping


def read_index(root):
    return json.loads((root / 'index.json').read_text(encoding='utf-8'), object_pairs_hook=unique_fields)


def compare_index(current, published):
    """Changes to an existing edition need a separately reviewed withdrawal."""
    require(list(current.items())[:len(published)] == list(published.items()),
            'previously published index entries were removed, reordered or replaced')


def verify_base(commit):
    # Read the base index as data. Never load code or extract archives from another checkout.
    require(re.fullmatch(r'[0-9a-f]{40}', commit), 'use the full base commit ID')
    name = ROOT.relative_to(PUBLIC.parent.parent).as_posix() + '/index.json'
    def git(*args):
        return subprocess.check_output(['git', *args], cwd=PUBLIC.parent.parent)
    listing = git('ls-tree', '--name-only', commit, '--', name)
    if listing.strip():
        published = json.loads(git('show', commit + ':' + name), object_pairs_hook=unique_fields)
        compare_index(read_index(ROOT), published)
        print('PASS preserved', len(published), 'edition fingerprints from', commit)
    else:
        print('No prior research index at', commit)


def verify_history(root, results=None):
    index = read_index(root)
    require(index and set(p.name for p in root.iterdir()) == set(index) | {'index.json'}, 'unlisted edition')
    previous = None
    last = next(reversed(index))
    for edition, fingerprint in index.items():
        require(re.fullmatch(r'\d{4}-\d\d-\d\d-v[1-9]\d*', edition), 'edition format')
        folder = root / edition
        require(set(p.name for p in folder.iterdir()) == {'record.json', 'checks.zip'}, 'edition inventory')
        source = (folder / 'record.json').read_bytes()
        record = json.loads(source, object_pairs_hook=unique_fields)
        require(record['edition'] == edition and digest(source) == fingerprint, 'edition checksum ' + edition)
        require(record['archive'] == package_info(folder / 'checks.zip'), 'archive checksum ' + edition)
        validate(record, previous, results if edition == last else None)
        check_guide(folder / 'checks.zip', record['checks'])
        previous = edition
    return index, record


def verify(public, results=None):
    root = public / 'research'
    index, record = verify_history(root, results)
    last = record['edition']
    require((public / 'media/portfolio/reproduce.zip').read_bytes() == (root / last / 'checks.zip').read_bytes(),
            'the current analysis changed, prepare a new edition')
    print(f"PASS {len(index)} research edition(s), {len(record['entries'])} credits, {len(record['checks'])} checks.")


def new_draft(day, root=ROOT, drafts=DRAFTS):
    """Copy the prior record outside the site. No inherited approval for a new edition."""
    _, data = verify_history(root)
    last = data['edition']
    key = next_key(day, last)
    data.update(edition=key, recorded=day, previous=last, change={'en': '', 'cs': ''}, archive={})
    data['production'].update(review=None, verification={'en': '', 'cs': ''})
    drafts.mkdir(exist_ok=True, parents=True)
    file = drafts / (key + '.json')
    with file.open('xb') as stream:
        stream.write(encode(data))
    print('Local draft:', file.name, '— check credits, changes, verification, metrics and both translations.')
    return file


def freeze(draft, root=ROOT, public=PUBLIC):
    """Append a record and its exact offline package. Never replace a released edition."""
    data = json.loads(draft.read_text(encoding='utf-8'), object_pairs_hook=unique_fields)
    index = verify_history(root)[0] if (root / 'index.json').exists() else {}
    key = data['edition']
    require(key not in index, 'edition exists, issue a correction as a new version')
    folder = public / 'media/portfolio'
    package = folder / evidence.NAME
    data['archive'] = package_info(package)
    validate(data, next(reversed(index), None), evidence.check(folder))
    check_guide(package, data['checks'])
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
    action = parser.add_mutually_exclusive_group()
    action.add_argument('--base', metavar='COMMIT', help='also protect all editions in a local base commit')
    action.add_argument('--draft', metavar='YYYY-MM-DD', help='start a new record in review-research/')
    action.add_argument('--freeze', type=Path, help='local reviewed draft JSON, new version only')
    args = parser.parse_args()
    if args.draft:
        new_draft(args.draft)
        parser.exit()
    if args.freeze:
        freeze(args.freeze)
    verify(PUBLIC, evidence.check(PUBLIC / 'media/portfolio'))
    if args.base:
        verify_base(args.base)
