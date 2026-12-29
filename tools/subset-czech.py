"""Generate optional Czech and headline WOFF2 shards from the site's own OFL web fonts.

Rebuild after replacing a family. The original Latin and Latin Extended
files remain available as fallbacks. See each family's license in public/fonts.
Tested with FontTools 4.69.1 and Brotli 1.2.1.
"""

from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont

FONTS = Path(__file__).resolve().parents[1] / "tym-trampolin-astro/public/fonts"
CHARS = "ČčĎďĚěŇňŘřŠšŤťŮůŽž"
CZECH = set(map(ord, CHARS))
# Keep this set in sync with the last Newsreader face in styles/fonts.css.
HEADLINE = set(range(32, 127)) | set(map(ord, "\u00a0ÁÉÍÓÚÝáéíóúý–—‘’‚“”„−"))


def make_shard(family, style, source="latin-ext", output="cs", codes=CZECH):
    original = FONTS / f"{family}-{source}-wght-{style}.woff2"
    target = FONTS / f"{family}-{output}-wght-{style}.woff2"
    font = TTFont(original, recalcTimestamp=False)
    assert codes <= set(font.getBestCmap())
    # Preserve the shape and advances at every weight, including GPOS and gvar.
    metrics = {cp: font["hmtx"][font.getBestCmap()[cp]] for cp in codes}
    axes = [(a.axisTag, a.minValue, a.maxValue) for a in font["fvar"].axes]
    options = subset.Options()
    options.name_IDs += [13, 14]  # font license and license URL
    shaper = subset.Subsetter(options)
    shaper.populate(unicodes=codes)
    shaper.subset(font)
    font.save(target)
    check = TTFont(target)
    assert set(check.getBestCmap()) == codes
    assert {cp: check["hmtx"][check.getBestCmap()[cp]] for cp in codes} == metrics
    assert [(a.axisTag, a.minValue, a.maxValue) for a in check["fvar"].axes] == axes
    assert target.stat().st_size < original.stat().st_size
    print(target.name, original.stat().st_size, "->", target.stat().st_size)


if __name__ == "__main__":
    make_shard("inter", "normal")
    make_shard("space-grotesk", "normal")
    make_shard("newsreader", "italic")
    make_shard("newsreader", "italic", "latin", "headlines", HEADLINE)
