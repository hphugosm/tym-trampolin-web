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

    def test_bad_edits(self):
        for case in ('claim', 'translation', 'review', 'pointer', 'duplicate', 'hidden', 'unrelated'):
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
                records.validate(data, self.record['previous'], self.results)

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
            later = dict(self.record, edition=key, recorded=key[:10], previous=self.key,
                         change={'en':'Test only', 'cs':'Pouze pro test'})
            later['entries'].reverse()
            draft.write_bytes(records.encode(later))
            records.freeze(draft, root)
            records.verify(public, self.results)
            earlier = root / self.key / 'record.json'
            self.assertEqual(self.source.read_bytes(), earlier.read_bytes())
            earlier.write_bytes(earlier.read_bytes() + b'\n')
            with self.assertRaisesRegex(ValueError, 'checksum'):
                records.verify(public, self.results)


if __name__ == '__main__':
    unittest.main()
