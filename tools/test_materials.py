"""Silent input, asset, output and packaging changes must fail offline verification."""
from pathlib import Path
from shutil import copytree
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

import materials


class MaterialTest(unittest.TestCase):
    def test_exact_inputs_and_distribution(self):
        with TemporaryDirectory() as temp:
            root = Path(temp).resolve()
            public, dist = root/'public', root/'dist'
            for folder in ('media/og', 'press'):
                (public/folder).mkdir(parents=True)
            source, asset = root/'input.ts', public/'photo.webp'
            card, pdf = public/'media/og/example.png', public/'press/profile.pdf'
            for file in (source, asset, card, pdf, public/'media/og-default.png'):
                file.write_bytes(b'original')
            copytree(public, dist)
            with patch.multiple(materials, REPO=root, PUBLIC=public, MANIFEST=root/'lock.json', FIXED=[source]):
                materials.record([asset])
                materials.verify(dist)
                for file, what in ((source, 'inputs'), (asset, 'assets'), (card, 'outputs'),
                                   (pdf, 'outputs'), (dist/'press/profile.pdf', 'outputs')):
                    with self.subTest(file=file):
                        file.write_bytes(b'edited')
                        with self.assertRaisesRegex(ValueError, what):
                            materials.verify(dist)
                        file.write_bytes(b'original')
                (dist/'press/extra.pdf').write_bytes(b'extra')
                with self.assertRaisesRegex(ValueError, 'extra.pdf'):
                    materials.verify(dist)


if __name__ == '__main__':
    unittest.main()
