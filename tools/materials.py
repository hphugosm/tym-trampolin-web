"""Bind tracked press documents and social cards to their sources. No rendering during verification."""
from hashlib import sha256
import json
from pathlib import Path
import sys

TOOLS = Path(__file__).resolve().parent
REPO = TOOLS.parent
APP = REPO / 'tym-trampolin-astro'
PUBLIC = APP / 'public'
MANIFEST = TOOLS / 'portfolio/materials.lock.json'
FIXED = [
    TOOLS / 'materials.py', TOOLS / 'export-materials.mjs', TOOLS / 'generate-materials.py',
    REPO / 'tym-trampolin-editorial/brand/tt-symbol.svg',
    *(TOOLS / 'portfolio' / name for name in (
        'books.mjs', 'forecast.mjs', 'press.mjs', 'render.mjs', 'selection.mjs', 'social.mjs',
        'studies.mjs', 'worksheet.mjs', 'print.css', 'package.json', 'package-lock.json')),
    *(APP / 'src' / name for name in ('i18n/paths.json', 'styles/fonts.css', 'scripts/field.ts', 'assets/images/robot.webp')),
    *(APP / 'src/data' / name for name in (
        'evidence.ts', 'portfolio.ts', 'site.ts', 'itinerary.ts', 'flight.json', 'forecast.json',
        'rolling-forecast.ts', 'solar-problem.ts', 'energy.json', 'solar-population.json')),
    *(PUBLIC / 'fonts' / (face+'-OFL.txt') for face in ('space-grotesk', 'inter', 'newsreader')),
]


def hashes(base, files):
    result = {}
    for file in sorted(files):
        if not file.resolve().is_relative_to(base) or file.is_symlink() or not file.is_file():
            raise ValueError(f'Check material path {file.name}')
        result[file.relative_to(base).as_posix()] = sha256(file.read_bytes()).hexdigest()
    return result


def outputs(root):
    # The packaging step also retains two historic font licences for old URLs.
    legacy = {'FONT-LICENSE-dm-sans.txt', 'FONT-LICENSE-manrope.txt'}
    press = [f for f in (root/'press').glob('*') if f.name not in legacy]
    return [*press, *sorted((root/'media/og').glob('*.png')), root/'media/og-default.png']


def record(assets):
    # render.mjs calls this after a complete, successful non-draft render.
    files = sorted({Path(name).resolve().relative_to(PUBLIC).as_posix() for name in assets})
    if not files:
        raise ValueError('Missing rendered assets')
    manifest = dict(inputs=hashes(REPO, FIXED), assets=hashes(PUBLIC, [PUBLIC / name for name in files]),
                    outputs=hashes(PUBLIC, outputs(PUBLIC)))
    MANIFEST.write_text(json.dumps(manifest, indent=2, sort_keys=True) + '\n', encoding='utf-8')
    verify(PUBLIC)


def matches(title, expected, actual):
    changed = sorted(name for name in expected.keys() | actual.keys() if expected.get(name) != actual.get(name))
    if changed:
        raise ValueError(f'Material {title} changed ({", ".join(changed[:4])}). '
                         'Review the sources, then run npm run materials in tools/portfolio.')


def verify(dist):
    saved = json.loads(MANIFEST.read_text(encoding='utf-8'))
    matches('inputs', saved['inputs'], hashes(REPO, FIXED))
    for root in {PUBLIC, dist}:
        matches('assets', saved['assets'], hashes(root, [root/name for name in saved['assets']]))
        matches('outputs', saved['outputs'], hashes(root, outputs(root)))
    print(f"PASS {len(saved['inputs'])} material inputs, {len(saved['assets'])} assets, {len(saved['outputs'])} output files.")


if __name__ == '__main__':
    if sys.argv[1:] == ['--rendered']:
        record(json.load(sys.stdin))
    else:
        verify(PUBLIC)
