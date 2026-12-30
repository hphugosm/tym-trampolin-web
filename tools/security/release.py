"""Offline release checks. Report paths and categories only, never matched values."""
from base64 import b64encode
from hashlib import sha256
from html.parser import HTMLParser
import json
from pathlib import Path, PurePosixPath
import re
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[2]
APP = ROOT / 'tym-trampolin-astro'
CONFIG = json.loads((APP / 'src/data/public-api.json').read_text())
LOCKS = [APP, ROOT/'tools/portfolio', ROOT/'tym-trampolin-editorial/landing-app']
TEXT = {'.html', '.js', '.css', '.txt', '.csv', '.json', '.mjs', '.md', '.xml', '.svg', '.vtt', '.py'}
BINARY = {'.gif', '.webp', '.avif', '.png', '.jpeg', '.jpg', '.ico', '.woff2', '.woff', '.ttf',
          '.mp3', '.mp4', '.webm', '.ogg', '.wav', '.pdf', '.zip'}
NAMES = {'CNAME', '.nojekyll', '.tt-astro-artifact'}
GALLERY = APP / 'src/assets/images/gallery'
ARCHIVE = ROOT / 'tym-trampolin-editorial/dist/assets/gallery'
MARKERS = {
    'local path': re.compile(rb'(?:/Users/|/home/[a-z][\w.-]*/|[A-Za-z]:\\Users\\|file:///|/private/var/)'),
    'privileged credential': re.compile(rb'-----BEGIN (?:OPENSSH |RSA |EC )?PRIVATE KEY-----|sb_secret_|gh[pousr]_[a-zA-Z0-9]{28}|github_pat_|eyJ[\w-]+\.[\w-]+\.[\w-]+'),
    'retired contact': re.compile(rb'(?i)@(?:icloud|gmail|seznam|outlook|hotmail|protonmail)\.[a-z]+|\+420(?:[ \-]*[0-9]){9}'),
}
MEDIA_MARKERS = (b'fi:faceid', b'rs:regionlist', b'gpslatitude', b'gpslongitude',
                 b'com.apple.quicktime.location', b'location.iso6709', b'locationcreated', b'locationshown')


def ensure(ok, name, category):
    if not ok:
        raise ValueError(f'{name}: {category}')


def check_jpeg(data, name):
    """Check JPEG headers directly, including APP1 TIFF offsets, without decoding pixels."""
    ensure(data.startswith(b'\xff\xd8'), name, 'invalid JPEG')
    pos = 2
    while pos < len(data):
        ensure(data[pos] == 255 and pos+4 <= len(data), name, 'bad JPEG segment')
        marker = data[pos+1]
        if marker == 218:
            return
        end = pos+2+int.from_bytes(data[pos+2:pos+4], 'big')
        ensure(pos+4 <= end <= len(data), name, 'bad JPEG length')
        segment = data[pos+4:end]
        if marker == 225:
            ensure(segment.startswith(b'Exif\0\0'), name, 'review non-EXIF APP1 metadata')
            tiff = segment[6:]
            ensure(tiff[:4] in (b'II*\0', b'MM\0*'), name, 'unexpected EXIF structure')
            order = 'big' if tiff[:2] == b'MM' else 'little'

            def number(offset, size):
                ensure(0 <= offset <= len(tiff)-size, name, 'invalid EXIF offset')
                return int.from_bytes(tiff[offset:offset+size], order)

            def directory(offset, primary):
                allowed = {274, 282, 283, 296, 34665} if primary else {40961, 40962, 40963}
                length = number(offset, 2)
                for i in range(length):
                    entry = offset+2+i*12
                    tag = number(entry, 2)
                    ensure(tag in allowed, name, 'unreviewed EXIF field')
                    if tag == 34665:
                        directory(number(entry+8, 4), False)
                ensure(number(offset+2+length*12, 4) == 0, name, 'embedded JPEG thumbnail')
            directory(number(4, 4), True)
        pos = end
    raise ValueError(f'{name}: no JPEG scan')


def inspect_content(name, data):
    suffix = PurePosixPath(name).suffix.lower()
    ensure(suffix in TEXT | BINARY or name in NAMES, name, 'unexpected file type')
    if suffix in ('.jpg', '.jpeg'):
        check_jpeg(data, name)
    if suffix in BINARY - {'.zip', '.woff2', '.woff', '.ttf'}:
        lower = data.lower()
        ensure(not any(marker in lower for marker in MEDIA_MARKERS), name, 'location or face metadata')
        if suffix in ('.png', '.webp', '.avif'):
            ensure(not any(t in data for t in (b'eXIf', b'Exif\0\0', b'http://ns.adobe.com/xap/',
                                              b'<x:xmpmeta')), name, 'review embedded image metadata')
        ensure(b'/Users/' not in data and b'file:///' not in data, name, 'embedded local path')
    if suffix in TEXT:
        for category, pattern in MARKERS.items():
            ensure(not pattern.search(data), name, category)
        if suffix in ('.html', '.json', '.csv', '.md') or (suffix == '.txt' and 'license' not in name.lower() and 'ofl' not in name.lower()):
            for address in re.findall(rb'(?i)\b[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}\b', data):
                ensure(address.lower() == b'team@tymtrampolin.cz', name, 'unexpected published email')
        for credential in re.findall(rb'sb_publishable_[A-Za-z0-9_-]+', data):
            ensure(credential == CONFIG['apiKey'].encode(), name, 'unknown client key')


class Scripts(HTMLParser):
    def __init__(self, path, text):
        super().__init__(convert_charrefs=False)
        self.path, self.policy, self.inline, self.script = path, None, set(), None
        self.feed(text)
        self.close()

    def handle_starttag(self, tag, attrs):
        at = dict(attrs)
        if tag == 'meta' and at.get('http-equiv', '').lower() == 'content-security-policy':
            ensure(self.policy is None, self.path, 'duplicate CSP')
            self.policy = {parts[0]: set(parts[1:]) for parts in (d.split() for d in at['content'].split(';')) if parts}
        for key, value in attrs:
            ensure(not key.startswith('on') and not (value or '').strip().lower().startswith('javascript:'),
                   self.path, 'inline handler')
        if tag == 'script':
            ensure(self.policy, self.path, 'missing CSP before script')
            if 'src' in at:
                ensure(not re.match(r'^(\w+:|//)', at['src']), self.path, 'external script')
            elif at.get('type') != 'application/ld+json':
                self.script = ''

    def handle_data(self, content):
        if self.script is not None:
            self.script += content

    def handle_endtag(self, tag):
        if tag == 'script' and self.script is not None:
            if self.script.strip():
                digest = b64encode(sha256(self.script.encode()).digest()).decode()
                self.inline.add("'sha256-" + digest + "'")
            self.script = None

    def verify(self, dashboard):
        p = self.policy
        ensure(p, self.path, 'missing CSP')
        permitted = dashboard if self.path.startswith('admin/') else self.inline
        ensure(p.get('script-src') == permitted | {"'self'"}, self.path, 'unexpected inline script policy')
        for rule in ['object-src', 'base-uri', 'script-src-attr']:
            ensure(p.get(rule) == {"'none'"}, self.path, 'missing ' + rule)
        ensure(p.get('default-src') == {"'self'"} and p.get('form-action') == {"'self'", 'mailto:'},
               self.path, 'missing default or form limits')
        ensure(p.get('style-src') == {"'self'", "'unsafe-inline'"} and p.get('frame-src') == {"'self'"},
               self.path, 'external styles or frames')
        ensure(p.get('img-src') == {"'self'", 'data:', 'blob:'} and p.get('media-src') == {"'self'", 'blob:'},
               self.path, 'external media')
        ensure(p.get('worker-src') == {"'self'", 'blob:'} and p.get('font-src') == {"'self'", 'data:'},
               self.path, 'external workers or fonts')
        ensure("'self'" in p.get('connect-src', set()) and
               p['connect-src'] <= {"'self'", 'data:', 'blob:', CONFIG['origin']},
               self.path, 'unexpected service origin')


def check_supply():
    count = 0
    for root in LOCKS:
        lock = json.loads((root/'package-lock.json').read_text())['packages']
        manifest = json.loads((root/'package.json').read_text())
        for key in ('dependencies', 'devDependencies'):
            ensure(lock[''].get(key, {}) == manifest.get(key, {}), root.name, 'manifest and lock differ')
        for module, data in lock.items():
            if not module:
                continue
            ensure(data.get('resolved', '').startswith('https://registry.npmjs.org/'), module, 'unexpected registry')
            ensure(re.fullmatch(r'sha512-[A-Za-z0-9+/]{86}==', data.get('integrity', '')), module, 'missing integrity')
            count += 1
    for workflow in (ROOT/'.github/workflows').glob('*.y*ml'):
        for action in re.findall(r'^\s*-?\s*uses:\s+([^\s#]+)', workflow.read_text(), re.M):
            ensure(action.startswith('./') or re.fullmatch(r'[\w./-]+@[0-9a-f]{40}', action),
                   workflow.name, 'action must use a pinned commit')
    return count


def check_container(container, name, data):
    ensure(not container.comment, name, 'unreviewed ZIP comment')
    for member in container.infolist():
        # The local file header can have different extra fields from the central index.
        start = member.header_offset
        ensure(data[start:start+4] == b'PK\x03\x04' and data[start+28:start+30] == b'\0\0'
               and not member.extra and not member.comment, name, 'unreviewed ZIP metadata')


def check_release(dist):
    packages = check_supply()
    pages, archives, files = [], 0, 0
    ensure((dist/'index.html').is_file(), 'site', 'build or package the site first')
    for folder in (GALLERY, ARCHIVE):
        for photo in folder.glob('*.jpg'):
            check_jpeg(photo.read_bytes(), photo.name)
    for file in sorted(dist.rglob('*')):
        name = file.relative_to(dist).as_posix()
        ensure(not file.is_symlink(), name, 'link in site tree')
        if not file.is_file():
            continue
        files += 1
        ensure(name in NAMES or not any(p.startswith('.') for p in PurePosixPath(name).parts), name, 'hidden file')
        data = file.read_bytes()
        inspect_content(name, data)
        if file.suffix == '.html':
            pages.append(Scripts(name, file.read_text()))
        if file.suffix == '.zip':
            with ZipFile(file) as z:
                check_container(z, name, data)
                seen = set()
                for member in z.infolist():
                    n = member.filename
                    ensure(not PurePosixPath(n).is_absolute() and '\\' not in n and ':' not in n and
                           not any(part.startswith('.') for part in PurePosixPath(n).parts) and
                           (member.external_attr >> 28) != 10 and n.casefold() not in seen, name, 'unsafe archive path')
                    seen.add(n.casefold())
                    ensure(not n.lower().endswith('.zip') and member.file_size < 50_000_000, name, 'archive member')
                    if n.lower().endswith('.pdf'):
                        ensure(name == 'press/press-kit.zip', name, 'unapproved PDF in archive')
                    inspect_content(name + '/' + n, z.read(member))
                    archives += 1
    admin = set().union(*(p.inline for p in pages if p.path.startswith('admin/')))
    for page in pages:
        page.verify(admin)
    print(f'PASS release checks on {files} files, {len(pages)} HTML policies, {archives} archive members and {packages} locked packages.')


if __name__ == '__main__':
    import argparse
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--supply-only', action='store_true')
    if parser.parse_args().supply_only:
        print(f'PASS {check_supply()} locked dependencies and pinned workflows.')
    else:
        check_release(ROOT/'production-dist')
