#!/usr/bin/env python3
"""Check the exact static files that will be served on GitHub Pages, without network access."""
import argparse
import csv
from functools import lru_cache
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import struct
from urllib.parse import urljoin, urlsplit, unquote
import xml.etree.ElementTree as ET
from zipfile import ZipFile

from security.release import check_release
from records import verify as check_editions
from materials import verify as check_materials
from evidence_bundle import check as check_bundle

REPO = Path(__file__).resolve().parents[1]
APP = REPO / 'tym-trampolin-astro'
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--dist', type=Path, default=APP / 'dist')
DIST = parser.parse_args().dist.resolve()
ORIGIN = 'https://tymtrampolin.cz'
NS = {'s': 'http://www.sitemaps.org/schemas/sitemap/0.9', 'x': 'http://www.w3.org/1999/xhtml'}
I18N = APP / 'src/i18n'
PATHS = json.loads((I18N / 'paths.json').read_text())
MEMBERS = json.loads((I18N / 'members.json').read_text())
SLUGS = json.loads((I18N / 'blog-slugs.json').read_text())
FILES = json.loads((I18N / 'legacy-files.json').read_text())
REDIRECTS = json.loads((REPO / 'tym-trampolin-editorial/migration/legacy-routes.json').read_text())
PROJECTS = {'energomapa', 'clearmessage', 'yezam', 'triple-t', 'tour-de-app', 'democraticon', 'tt-decin', 'nokitchen', 'silent-night',
            'real-estate-video', 'website-studies', 'education-tools', 'ai-radio', 'doom-bounce'}
PEOPLE = {'hugo-kubicek', 'daniel-vozenilek', 'vojtech-cakrt', 'honza-smrz'}
ADMIN = ('', 'ai/', 'doom/', 'finance/', 'github/', 'infra/', 'logs/', 'projekty/',
         'spoluprace/', 'uspechy/', 'web/')
LOCAL_FILES = set()
OUTBOUND = set()


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.path = path
        self.tags = []
        self.text = built_file(path).read_text()
        self.feed(self.text)
        self.close()
        self.ids = [a['id'] for _, a in self.tags if 'id' in a]

    def handle_starttag(self, name, attrs):
        self.tags.append((name, dict(attrs)))

    def find(self, tag, **attrs):
        return [a for name, a in self.tags if name == tag and all(a.get(k) == v for k, v in attrs.items())]

    def one(self, tag, **attrs):
        matches = self.find(tag, **attrs)
        assert len(matches) == 1, f'{self.path}: expected one {tag} {attrs}, found {len(matches)}'
        return matches[0]

    def data(self, key):
        return any(key in a for _, a in self.tags)

    def meta(self, **attrs):
        return self.one('meta', **attrs)['content']


def built_file(url):
    path = unquote(urlsplit(url).path)
    assert path.startswith('/') and '..' not in path.split('/'), url
    result = DIST / path.lstrip('/')
    if path.endswith('/'):
        result = result / 'index.html'
    return result


@lru_cache(maxsize=None)
def read_page(path):
    return Page(path)


def check_url(path, target):
    if target.startswith(('data:', 'mailto:', 'tel:', 'blob:')):
        return
    assert target, f'Empty URL in {path}'
    url = urlsplit(urljoin(ORIGIN + path, target))
    assert url.scheme in ('http', 'https'), f'Unexpected scheme: {path} → {target}'
    if url.netloc != urlsplit(ORIGIN).netloc:
        OUTBOUND.add(url.geturl())
        return
    file = built_file(url.path or '/')
    assert file.is_file(), f'Broken local link: {path} → {target}'
    LOCAL_FILES.add(file)
    if url.fragment and file.suffix == '.html':
        assert unquote(url.fragment) in read_page(url.path).ids, f'Missing anchor: {path} → {target}'


def check_dependencies(page):
    assert len(page.ids) == len(set(page.ids)), f'Duplicate IDs in {page.path}'
    for tag, attrs in page.tags:
        for key in ('href', 'src', 'poster', 'data-src', 'action'):
            if key in attrs:
                check_url(page.path, attrs[key])
        if 'srcset' in attrs and 'data:' not in attrs['srcset']:
            for candidate in attrs['srcset'].split(','):
                check_url(page.path, candidate.strip().split()[0])
        for key in ('aria-labelledby', 'aria-controls', 'aria-describedby', 'aria-details', 'headers'):
            for ref in (attrs.get(key) or '').split():
                assert ref in page.ids, f'{page.path}: {key} references missing #{ref}'
        if tag == 'label' and 'for' in attrs:
            assert attrs['for'] in page.ids, f'{page.path}: label without target {attrs["for"]}'
        if tag == 'img':
            assert 'alt' in attrs, f'{page.path}: missing image alternative {attrs.get("src")}'


def route_pairs():
    pairs = [pair for key, pair in PATHS.items() if key != 'missing']
    for bases, required in ((PATHS['projects'], PROJECTS), (MEMBERS, PEOPLE)):
        actual = []
        for prefix in bases.values():
            root = DIST / prefix.lstrip('/')
            actual.append({p.parent.name for p in root.glob('*/index.html')})
        assert actual[0] == actual[1] and required <= actual[0], f'Lost routes at {bases}: {actual}'
        pairs.extend({l: prefix + slug + '/' for l, prefix in bases.items()} for slug in sorted(actual[0]))
    # A translated post may have a different slug, or only one published language.
    posts = {}
    for locale, base in PATHS['blog'].items():
        for file in (DIST / base.lstrip('/')).glob('*/index.html'):
            slug = file.parent.name
            key = next((name for name, translations in SLUGS.items() if translations.get(locale) == slug), slug)
            posts.setdefault(key, {})[locale] = base + slug + '/'
    for key, translations in SLUGS.items():
        assert posts.get(key) == {l: PATHS['blog'][l] + name + '/' for l, name in translations.items()}, f'Lost article: {key}'
    pairs.extend(posts.values())
    return pairs, {p for pair in posts.values() for p in pair.values()}


def check_public(page, pair, locale, article):
    path, text = page.path, page.text
    assert page.one('html')['lang'] == locale, path
    # SVG regions have their own <title>. Count only the document title.
    assert len(re.findall(r'<title>[^<]+</title>', text.split('</head>', 1)[0])) == 1, path
    page.one('h1')
    page.one('main', id='main')
    page.one('a', href='#main')
    assert page.meta(name='description').strip() and all(
        'noindex' not in entry.get('content', '').lower() for entry in page.find('meta', name='robots')), path
    assert page.one('link', rel='canonical')['href'] == ORIGIN + path, path
    assert page.meta(property='og:url') == ORIGIN + path
    image = page.meta(property='og:image')
    assert image.endswith(f'-{locale}.png') and image == page.meta(name='twitter:image'), path
    assert image.startswith(ORIGIN + '/media/og/') and built_file(image).is_file(), path
    assert page.meta(property='og:locale') == ('cs_CZ' if locale == 'cs' else 'en_GB')
    assert page.meta(property='og:type') == ('article' if article else 'website'), path
    links = {a['hreflang']: a['href'] for a in page.find('link', rel='alternate') if 'hreflang' in a}
    expected = {l: ORIGIN + dest for l, dest in pair.items()}
    assert links == dict(expected, **{'x-default': expected.get('en') or expected['cs']}), f'Wrong hreflang: {path}'
    switch = [a for a in page.find('a') if 'lang-link' in a.get('class', '').split()]
    assert {a['hreflang']: a['href'] for a in switch} == pair, f'Language switch loses the page: {path}'
    assert all(a['aria-label'].startswith(a['lang'].upper()) for a in switch), path
    assert [a['href'] for a in switch if a.get('aria-current')] == [path], path
    nav = re.search(r'<div\b[^>]*data-desktop-nav[^>]*>(.*?)</div>', text, re.S)
    assert nav and re.findall(r'<a\b[^>]*href="([^"]+)"', nav[1]) == [
        PATHS[key][locale] for key in ('projects', 'about', 'journey', 'blog', 'academics')
    ], f'Missing or out-of-order navigation: {path}'

    schemas = [json.loads(body) for body in re.findall(
        r'<script[^>]*type="application/ld\+json"[^>]*>(.*?)</script>', text, re.S)]
    org = next(x for x in schemas if x['@type'] == 'Organization')
    assert org['name'] == 'Tým Trampolín' and org['email'] == 'team@tymtrampolin.cz'
    assert {m['url'] for m in org['member']} >= {ORIGIN + MEMBERS[locale] + m + '/' for m in PEOPLE}
    item = next(x for x in schemas if x['@type'] != 'Organization')
    assert item['inLanguage'] == locale and item['url'] == ORIGIN + path
    if path.startswith(MEMBERS[locale]):
        assert item['@type'] == 'ProfilePage' and item['mainEntity']['@type'] == 'Person'
        if path.endswith('/honza-smrz/'):
            assert item['mainEntity']['name'] == 'Honza Smrž'
            assert item['mainEntity']['alternateName'] == 'Jan Smrž'
            assert item['mainEntity']['sameAs'] == 'https://hphugosm.github.io/honza-smrz-portfolio/'
            assert 'Robin János Morvai' in text and 'Microsoft MakeCode' in text
    if path.startswith(PATHS['projects'][locale]) and path != PATHS['projects'][locale]:
        assert item['@type'] == 'CreativeWork' and item['name']
        if path.endswith('/democraticon/'):
            assert item['author']['@type'] == 'Organization', f'Incorrect individual attribution: {path}'
        if path.endswith(('/nokitchen/', '/silent-night/')):
            assert 'author' not in item and item['publisher'] == {'@type': 'Organization', 'name':'Tým Trampolín'}
        if path.endswith('/triple-t/'):
            assert 'author' not in item and [person['name'] for person in item['contributor']] == ['Hugo Kubíček']
        if path.endswith('/tt-decin/'):
            assert 'publisher' in item and 'author' not in item
            assert [person['name'] for person in item['publisher']] == ['Hugo Kubíček']
            assert 'Honza Smrž' in text
        if path.endswith('/tour-de-app/'):
            assert 'Tour de App 2026/27' in item['name'] and item['name'].startswith(('Our application', 'Naše rozpracovaná')), path
            assert [person['name'] for person in item['author']] == ['Hugo Kubíček', 'Daniel Voženílek']
        if path.endswith(('/clearmessage/', '/energomapa/', '/yezam/')):
            assert [author['name'] for author in item['author']] == ['Hugo Kubíček']
        if path.endswith('/clearmessage/'):
            claim = {
                'en': 'ClearMessage was developed independently by Hugo Kubíček under the Tým Trampolín name and won second place at EvoHacks2026.',
                'cs': 'ClearMessage vyvinul samostatně Hugo Kubíček pod značkou Tým Trampolín a získal s ním druhé místo na EvoHacks2026.',
            }[locale]
            assert claim in item['creditText'] and 'Codex' in item['creditText']
            assert claim in text.split('</head>', 1)[-1], 'ClearMessage needs individual credit in the article'
            record = json.loads((DIST / 'research/index.json').read_text())
            current = json.loads((DIST / 'research' / next(reversed(record)) / 'record.json').read_text())
            original = next(row for row in current['entries'] if row['id'] == 'clearmessage')
            assert claim in original['student'][locale] and 'Codex' in original['assistance'][locale]
        assert not re.search(r'e-shop|e‑shop|analytický systém|analytics pipeline', text, re.I), path
    if article:
        assert page.data('data-blog-article')
        assert item['@type'] == 'BlogPosting' and item['mainEntityOfPage'] == ORIGIN + path
        assert page.find('a', href=PATHS['blog'][locale])
        if page.data('data-shake-article'):
            assert all(page.data(marker) for marker in ('data-study-challenge', 'data-tutor-comparison', 'data-copy-prompt'))
            challenge = '100 € × 1,20 × 0,80 = 96 €' if locale == 'cs' else '€100 × 1.20 × 0.80 = €96'
            assert challenge in re.sub(r'</?strong>', '', text), f'Incorrect exercise: {path}'
    if path == PATHS['music'][locale]:
        assert 'reveal' not in page.one('section', id='player-card').get('class', '')
        assert page.one('input', id='progress-bar', type='range')['aria-label']
        assert len([a for a in page.find('button') if 'data-src' in a]) == 10
    if path == PATHS['forecast'][locale]:
        assert item['@type'] == 'Article' and 'author' not in item and len(item['citation']) == 3
        assert 'download' in page.one('a', href=f'/press/forecast-note-{locale}.pdf')
        assert len(page.find('option')) == 355
    if path == PATHS['academics'][locale]:
        for document in ('team-profile', 'selected-projects', 'achievements', 'solar-method', 'forecast-note'):
            assert 'download' in page.one('a', href=f'/press/{document}-{locale}.pdf')
    if path.endswith('/ai-radio/'):
        assert ('Vysílání pozastaveno' if locale == 'cs' else 'Broadcasting paused') in text
        assert not re.search(r'LIVE /|LIVE ·|24/7|LIVE →', text) and 'Hugo Kubíček' in text
    check_dependencies(page)


def check_sitemap(public):
    xml = ET.parse(DIST / 'sitemap-0.xml')
    entries = xml.findall('s:url', NS)
    assert (DIST / 'sitemap.xml').read_bytes() == (DIST / 'sitemap-0.xml').read_bytes()
    assert ET.parse(DIST / 'sitemap-index.xml').findtext('s:sitemap/s:loc', namespaces=NS) == ORIGIN + '/sitemap-0.xml'
    assert len(entries) == len(public) and {e.findtext('s:loc', namespaces=NS) for e in entries} == {
        ORIGIN + path for path in public
    }, 'Sitemap includes an alias, admin page, duplicate or missing locale'
    for entry in entries:
        path = urlsplit(entry.findtext('s:loc', namespaces=NS)).path
        links = {a.attrib['hreflang']: a.attrib['href'] for a in entry.findall('x:link', NS)}
        assert links == {l: ORIGIN + dst for l, dst in public[path].items()}, f'Incorrect sitemap alternates: {path}'
    assert (DIST / 'CNAME').read_text().strip() == 'tymtrampolin.cz'
    robots = (DIST / 'robots.txt').read_text()
    assert 'Disallow: /admin/' in robots and ORIGIN + '/sitemap-index.xml' in robots


def check_compatibility():
    redirects = {**REDIRECTS, '/landing/': '/', **{'/' + file: dest for file, dest in FILES.items()}}
    for old, dest in redirects.items():
        page = read_page(old)
        assert page.meta(**{'http-equiv': 'refresh'}) == '0;url=' + dest, f'Missing redirect: {old} → {dest}'
        assert 'noindex' in page.meta(name='robots')
        assert page.find('a', href=dest)
        check_url(old, dest)
    for loc in ET.parse(REPO / 'sitemap.xml').findall('s:url/s:loc', NS):
        file = Path(urlsplit(loc.text).path).name
        assert (DIST / file).is_file(), f'Missing pre-Astro file: {file}'
    for l, dest in PATHS['missing'].items():
        page = read_page(dest)
        assert page.one('html')['lang'] == l and 'noindex' in page.meta(name='robots')
        assert page.one('link', rel='canonical')['href'] == ORIGIN + dest
        check_dependencies(page)
    for suffix in ADMIN:
        page = read_page('/admin/' + suffix)
        assert 'noindex' in page.meta(name='robots') and 'dash-gate' in page.ids, page.path
        for tag, attrs in page.tags:
            for ref in ('href', 'src'):
                if (attrs.get(ref) or '').startswith('/_assets/'):
                    check_url(page.path, attrs[ref])
    assert (DIST / 'HymnaTT.mp3').read_bytes() == (DIST / 'HymnaTT_original.mp3').read_bytes()
    runner = (DIST / 'kilometry-jdes.html').read_text()
    assert not re.search('hasAccess|GAME_ACCESS_KEY|GAME_USER_KEY|tt_game_access|tt_game_user|vyplň newsletter', runner)
    worker = (DIST / 'sw_doom.js').read_text()
    for name in ('CORE', 'RUNTIME_FILES'):
        body = re.search(r'const ' + name + r'\s*=\s*\[(.*?)\]', worker, re.S)[1]
        for file in re.findall(r'["\']([^"\']+)["\']', body):
            check_url('/', file)
    manifest = json.loads((DIST / 'manifest_doom.json').read_text())
    for file in [manifest['start_url'], *(icon['src'] for icon in manifest['icons'])]:
        check_url('/', file)
    return len(redirects)


def check_media():
    check_materials(DIST)
    check_editions(DIST, check_bundle(DIST / "media/portfolio"))
    expected_zips = {'media/portfolio/reproduce.zip', 'media/album/tym-trampolin-digital-album.zip',
                     'press/press-kit.zip'}
    expected_zips.update(f'research/{edition}/checks.zip'
                         for edition in json.loads((DIST / 'research/index.json').read_text()))
    assert expected_zips == {file.relative_to(DIST).as_posix() for file in DIST.rglob('*')
                             if file.suffix.lower() == '.zip'}, 'Review public archive inventory'
    album = DIST / 'media/album'
    with ZipFile(album / 'tym-trampolin-digital-album.zip') as archive:
        tracks = {file.name: file for file in album.glob('*.mp3')}
        assert len(tracks) == 10 and set(archive.namelist()) == set(tracks)
        for name, file in tracks.items():
            assert archive.read(name) == file.read_bytes(), 'Archived track differs from the player version'
    press = DIST / 'press'
    with ZipFile(press / 'press-kit.zip') as archive:
        assert archive.testzip() is None
        expected = {'README.txt', 'README.md', 'Logo.png', 'Logo-web.webp',
                    'logo-trampolin.svg', 'logo-trampolin-dark.svg', 'partner-onepager.pdf'}
        expected.update('FONT-LICENSE-' + name + '.txt' for name in ('inter', 'newsreader', 'space-grotesk'))
        for lang in ('cs', 'en'):
            expected.add('team-facts-' + lang + '.txt')
            for doc in ('team-profile', 'selected-projects', 'achievements', 'solar-method', 'forecast-note'):
                expected.add(doc + '-' + lang + '.pdf')
        assert set(archive.namelist()) == expected, 'Unexpected or missing material in press kit'
        approved = {press / name for name in expected if name.endswith('.pdf')}
        assert {file for file in DIST.rglob('*') if file.suffix.lower() == '.pdf'} == approved, \
            'Review new public documents. Personal CV drafts must remain outside the site.'
        for file in expected:
            data = archive.read(file)
            assert data and data == (press / file).read_bytes(), f'Media kit is out of sync: {file}'
            if file.endswith('.pdf'):
                assert data.startswith(b'%PDF') and b'/StructTreeRoot' in data, f'Invalid or untagged PDF: {file}'
            if file.startswith('team-facts') or file == 'README.txt':
                assert 'team@tymtrampolin.cz' in data.decode()
    assert (press / 'partner-onepager.pdf').read_bytes() == (press / 'team-profile-cs.pdf').read_bytes()
    for file in (DIST / 'media/og').glob('*.png'):
        assert struct.unpack('>II', file.read_bytes()[16:24]) == (1200, 630), f'Wrong OG dimensions: {file.name}'
    with (DIST / 'media/portfolio/energy-0.6.1.csv').open() as f:
        header, *rows = csv.reader(f)
    dataset = json.loads((APP / 'src/data/energy.json').read_text())
    energy = dataset['figures']
    base = 'https://github.com/hphugosm/energomapa-cr/blob/' + dataset['sha'] + '/'
    assert header[9:] == ['atlas_version', 'source_manifest', 'charging_method', 'pvgis_source', 'eru_source', 'mpo_source']
    assert len(rows) == len(energy) == 15
    for row, area in zip(rows, energy):
        assert row[0] == area['name'] and row[1] == area['id'] and int(row[2]) == area['count']
        assert row[9:12] == [dataset['version'], base + 'public/data/manifest.json', base + 'docs/charging-methodology.md']
        assert row[12:] == [layer['source'] for layer in dataset['layers']]
        for n, metric in enumerate(area['stats']):
            assert abs(float(row[3 + 2*n]) - metric['value']) < .00001
            assert int(row[4 + 2*n]) == metric['available']
    for css in (DIST / '_assets').glob('*.css'):
        for target in re.findall(r'''url\(["']?([^)"']+)["']?\)''', css.read_text()):
            check_url('/_assets/' + css.name, target)


def main():
    if not __debug__:
        raise RuntimeError('Do not disable assertions during verification.')
    pairs, articles = route_pairs()
    public = {path: pair for pair in pairs for path in pair.values()}
    assert len(public) == sum(map(len, pairs)), 'Route collision'
    for pair in pairs:
        for locale, path in pair.items():
            check_public(read_page(path), pair, locale, path in articles)
    check_sitemap(public)
    redirects = check_compatibility()
    check_media()
    check_release(DIST)
    print(f'PASS {len(public)} public pages, {len(articles)} articles, {len(ADMIN)} admin gates, '
          f'{redirects} redirects, {len(LOCAL_FILES)} linked local files, '
          f'{len(OUTBOUND)} external destinations inventoried (offline).')
    print('Verified languages, metadata, authorship, navigation, references, anchors, media, '
          'application materials, CSV, reproducible analyses, sitemap and historical URLs.')


if __name__ == '__main__':
    main()
