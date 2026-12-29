"""Prove a later update can be added without modifying the edition it cites."""
import copy
import json
from pathlib import Path
import tempfile
import unittest

import records


class EditionTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.key = next(reversed(records.read_index(records.ROOT)))
        cls.source = records.ROOT / cls.key / 'record.json'
        cls.record = json.loads(cls.source.read_bytes())
        cls.results = records.evidence.check(records.PUBLIC / 'media/portfolio')

    def test_published_index(self):
        old = {'first': 'a', 'second': 'b'}
        records.compare_index({**old, 'third': 'c'}, old)
        for altered in ({'first': 'a'}, {'second': 'b', 'first': 'a'}, {**old, 'first': 'changed'}):
            with self.assertRaisesRegex(ValueError, 'previously published'):
                records.compare_index(altered, old)
        with self.assertRaisesRegex(ValueError, 'duplicate JSON field'):
            json.loads('{"first":"a","first":"b"}', object_pairs_hook=records.unique_fields)
        with self.assertRaisesRegex(ValueError, 'base commit'):
            records.verify_base('--invalid')

    def test_public_references(self):
        for bad in ['https://localhost/a', 'https://127.0.0.1/x', 'https://host.local/a',
                    '/record?%74oken=example', 'https://example.org/a?X-Amz-Signature=example',
                    '//host.example/', 'https://name@example.org/file', 'https://192.168.10.1/']:
            with self.subTest(bad=bad):
                self.assertFalse(records.public_url(bad))
        for good in ['https://example.org/a?id=1', '/research/index.json']:
            self.assertTrue(records.public_url(good))

    def test_bad_edits(self):
        for case in ('claim', 'translation', 'review', 'pointer', 'duplicate', 'hidden', 'unrelated',
                     'swapped', 'review-link', 'lineage'):
            with self.subTest(case=case), self.assertRaises(ValueError):
                data = copy.deepcopy(self.record)
                if case == 'claim':
                    data['checks'][0]['metrics'] = {'invented': 1}
                elif case == 'translation':
                    data['entries'][0]['student']['cs'] = ''
                elif case == 'review':
                    data['production']['review'] = {'date': '2027-01-01'}
                elif case == 'pointer':
                    data['checks'][0]['entry'] = 'unlisted'
                elif case == 'duplicate':
                    data['entries'].append(data['entries'][0])
                elif case == 'hidden':
                    data['entries'][0]['private'] = 'must not be published'
                elif case == 'unrelated':
                    data['checks'][0]['inputs'].append('missing.csv')
                elif case == 'swapped':
                    data['checks'][0]['inputs'], data['checks'][1]['inputs'] = (
                        data['checks'][1]['inputs'], data['checks'][0]['inputs'])
                    records.check_guide(self.source.parent/'checks.zip', data['checks'])
                elif case == 'review-link':
                    data['production']['review'] = dict(date=data['recorded'], scope=data['change'],
                                                        url='//example.invalid')
                elif case == 'lineage':
                    data['edition'] = data['recorded']+'-v999999'
                records.validate(data, self.record['previous'], self.results)

    def test_draft_no_overwrite(self):
        with tempfile.TemporaryDirectory() as tmp:
            day = self.key[:10]
            draft = records.new_draft(day, drafts=Path(tmp))
            data = json.loads(draft.read_bytes())
            self.assertEqual(self.key, data['previous'])
            self.assertEqual(data['edition'], day + '-v' + str(int(self.key.split('-v')[1])+1))
            self.assertIsNone(data['production']['review'])
            self.assertEqual(data['production']['verification'], {'en': '', 'cs': ''})
            with self.assertRaises(FileExistsError):
                records.new_draft(day, drafts=Path(tmp))
            with self.assertRaisesRegex(ValueError, 'change summary'):
                records.validate(data, self.key, self.results)
            with self.assertRaises(ValueError):
                records.new_draft('2001-01-01', drafts=Path(tmp))

    def test_future_update(self):
        from shutil import copytree
        with tempfile.TemporaryDirectory() as tmp:
            public = Path(tmp)
            root = public / 'research'
            copytree(records.ROOT, root)
            folder = public / 'media/portfolio'
            folder.mkdir(parents=True)
            pack = records.PUBLIC / 'media/portfolio/reproduce.zip'
            (folder/'reproduce.zip').write_bytes(pack.read_bytes())
            draft = public / 'draft.json'
            draft.write_bytes(self.source.read_bytes())
            with self.assertRaisesRegex(ValueError, 'edition exists'):
                records.freeze(draft, root)
            year = max(2027, int(self.key[:4])+1)
            key = f'{year}-01-01-v1'
            draft = records.new_draft(key[:10], root, public/'drafts')
            later = json.loads(draft.read_bytes())
            later['change'] = {'en':'Test only', 'cs':'Pouze pro test'}
            later['production']['verification'] = {'en':'Test only', 'cs':'Pouze pro test'}
            later['entries'].reverse()
            draft.write_bytes(records.encode(later))
            records.freeze(draft, root)
            records.verify(public, self.results)
            earlier = root / self.key / 'record.json'
            self.assertEqual(self.source.read_bytes(), earlier.read_bytes())
            earlier.write_bytes(earlier.read_bytes() + b'\n')
            with self.assertRaisesRegex(ValueError, 'checksum'):
                records.verify(public, self.results)
            with self.assertRaisesRegex(ValueError, 'checksum'):
                records.new_draft(key[:10], root, public/'drafts')


if __name__ == '__main__':
    unittest.main()
