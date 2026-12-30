"""Small offline regression tests. Fixtures are synthetic and never packaged."""
import unittest
from io import BytesIO
from zipfile import ZipFile, ZipInfo

from release import inspect_content, Scripts, check_jpeg, check_container


class ReleaseTests(unittest.TestCase):
    def test_published_contacts(self):
        inspect_content('card.html', b'team@tymtrampolin.cz')
        with self.assertRaisesRegex(ValueError, 'unexpected published email'):
            inspect_content('card.html', b'sample@example.invalid')

    def test_local_files(self):
        for name, body in [('photo.raw', b''), ('log.json', b'file:///sample'),
                           ('press.pdf', b'file:///sample'), ('chart.avif', b'Exif\0\0'),
                           ('film.mp4', b'location.ISO6709'), ('photo.webp', b'rs:RegionList')]:
            with self.subTest(name=name), self.assertRaises(ValueError):
                inspect_content(name, body)

    def test_unreviewed_key(self):
        with self.assertRaisesRegex(ValueError, 'unknown client key'):
            inspect_content('app.js', b'sb_publishable_example')

    def test_unreviewed_image_tag(self):
        # Empty little-endian IFD, then one unapproved device field.
        def sample(directory):
            body = b'Exif\0\0II*\0\x08\0\0\0' + directory + bytes(4)
            return b'\xff\xd8\xff\xe1' + (len(body)+2).to_bytes(2, 'big') + body + b'\xff\xda\0\0'
        check_jpeg(sample(bytes(2)), 'clean')
        with self.assertRaisesRegex(ValueError, 'unreviewed EXIF field'):
            check_jpeg(sample(b'\x01\0\x0f\x01' + bytes(10)), 'device')

    def test_archive_extra_fields(self):
        for clean in (True, False):
            with self.subTest(clean=clean):
                stream = BytesIO()
                entry = ZipInfo('data.csv')
                if not clean:
                    entry.extra = b'ux\x01\x00\x01'
                with ZipFile(stream, 'w') as z:
                    z.writestr(entry, b'value')
                with ZipFile(stream) as z:
                    if clean:
                        check_container(z, 'sample.zip', stream.getvalue())
                    else:
                        with self.assertRaisesRegex(ValueError, 'ZIP metadata'):
                            check_container(z, 'sample.zip', stream.getvalue())

    def test_page_policy(self):
        with self.assertRaisesRegex(ValueError, 'missing CSP'):
            Scripts('page', '<script></script>')
        with self.assertRaisesRegex(ValueError, 'inline handler'):
            Scripts('page', '<button onclick="">')
        meta = '<meta http-equiv="Content-Security-Policy" content="script-src \'self\'">'
        with self.assertRaisesRegex(ValueError, 'unexpected inline script policy'):
            Scripts('page', meta + '<script>/* example */</script>').verify(set())


if __name__ == '__main__':
    unittest.main()
