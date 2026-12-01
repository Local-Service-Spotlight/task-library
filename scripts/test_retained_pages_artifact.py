import io
import json
import tarfile
import tempfile
import unittest
from check_retained_pages_artifact import ORIGIN, check_ledger, check_tar, decode_manifest, digest, check_visuals, verified_tar


class RetainedPagesTests(unittest.TestCase):
    def setUp(self):
        names = ('app.js', 'index.html', 'training.js', 'training.css', 'data.json')
        self.files = {name: digest(name.encode()) for name in names}
        self.ledger = b'current reviewed ledger'
        self.review = {'schema':'task-library-pages-reviewed-tree-v1','origin':ORIGIN,
                       'preimage':self.files.copy(),'candidate':self.files.copy(),
                       'sourceVisualSha256':[digest(b'published diagram')],
                       'takedownsSha256':digest(self.ledger), 'artifactTarSha256':digest(b'archive'),
                       'visualEvidenceSha256':digest(b'review')}

    def manifest(self):
        raw = json.dumps(self.review).encode()
        return decode_manifest(raw, digest(raw))

    def archive(self, entries):
        box = io.BytesIO()
        with tarfile.open(fileobj=box, mode='w') as tar:
            for name, body in entries:
                item = tarfile.TarInfo(name)
                item.size = len(body)
                tar.addfile(item, io.BytesIO(body))
        box.seek(0)
        return box

    def test_reviewed_editorial_artifact(self):
        self.review['preimage']['data.json'] = digest(b'previous public instructions')
        review = self.manifest()
        observed = check_tar(self.archive((n,n.encode()) for n in self.files), review['candidate'])
        self.assertEqual(observed, self.files)
        check_ledger(self.ledger, review)

    def test_changed_renderer_is_outside_the_case(self):
        self.review['candidate']['app.js'] = digest(b'different application')
        with self.assertRaisesRegex(ValueError, 'outside reviewed'):
            self.manifest()

    def test_wrong_review_digest(self):
        with self.assertRaisesRegex(ValueError, 'manifest digest'):
            decode_manifest(json.dumps(self.review).encode(), digest(b'unrelated receipt'))

    def test_changed_missing_extra_or_duplicate_member_holds(self):
        good = [(n,n.encode()) for n in self.files]
        for changed in [good[:-1], good[:-1]+[('data.json',b'later update')],
                        good+[('new.png',b'new file')],good+[good[0]]]:
            with self.subTest(changed=changed), self.assertRaises(ValueError):
                check_tar(self.archive(changed),self.files)

    def test_archive_metadata_must_match_independent_pin(self):
        body = self.archive((n,n.encode()) for n in self.files).getvalue()
        self.review['artifactTarSha256'] = digest(body)
        with tempfile.TemporaryFile() as f:
            f.write(body)
            f.flush()
            verified_tar(f, self.review)
            f.seek(0, 2)
            f.write(b'\x00' * 512)
            f.flush()
            with self.assertRaisesRegex(ValueError, 'independently reviewed tar'):
                verified_tar(f, self.review)

    def test_visual_evidence_is_bound_and_reconciled(self):
        raw = json.dumps({'sourceVisuals':{'diagram':digest(b'published diagram')}}).encode()
        self.review['visualEvidenceSha256'] = digest(raw)
        check_visuals(raw, self.review)
        with self.assertRaisesRegex(ValueError, 'evidence changed'):
            check_visuals(raw + b' ', self.review)
        self.review['sourceVisualSha256'] = [digest(b'another diagram')]
        with self.assertRaisesRegex(ValueError, 'visuals differ'):
            check_visuals(raw, self.review)

    def test_changed_or_matching_ledger_holds(self):
        with self.assertRaisesRegex(ValueError, 'changed current'):
            check_ledger(b'later ledger', self.review)
        ledger = self.review['sourceVisualSha256'][0].encode()
        self.review['takedownsSha256'] = digest(ledger)
        with self.assertRaisesRegex(ValueError, 'takedown hash'):
            check_ledger(ledger, self.review)


if __name__ == '__main__':
    unittest.main()
