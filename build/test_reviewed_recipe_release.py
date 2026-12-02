from pathlib import Path
import sys
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
import reviewed_recipe_release as release


class FirstRecipePublication(unittest.TestCase):
    def payload(self, directory, day='01', text='Reviewed instructions'):
        stamp = f'2026-12-{day}T12:00:00+00:00'
        date = f'December {int(day)}, 2026'
        data = {'updated': date, 'executionHistory': {'asOf': stamp},
                'categories': [{'tasks': [{'slug': 'recipe', 'content': text}]}]}
        (directory / 'data.json').write_bytes(release.json_bytes(data))
        (directory / 'verification-queue.json').write_bytes(release.json_bytes({'generatedAt': stamp}))
        (directory / 'index.html').write_text('<h1>Guide</h1><svg><circle r="2"/></svg>')
        return data

    def test_clock_fields_are_portable_and_actual_content_is_bound(self):
        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.payload(root)
            original = release.inspect_payload(root)
            self.payload(root, day='02')
            self.assertEqual(release.inspect_payload(root), original)
            self.payload(root, day='02', text='A different recipe')
            self.assertNotEqual(release.inspect_payload(root)[0], original[0])

    def test_content_and_public_visual_are_checked_once(self):
        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            directory = root / 'output'
            directory.mkdir()
            published = self.payload(directory, text='Prior instructions')
            reviewed = self.payload(directory)
            files, visuals = release.inspect_payload(directory)
            source = root / 'recipe.md'
            source.write_text('Editorial review')
            reference = root / 'scripts' / 'reference.json'
            reference.parent.mkdir()
            reference.write_bytes(release.json_bytes({
                'previousRecipes': release.recipe_hashes(published, {'recipe'}),
                'reviewedRecipes': release.recipe_hashes(reviewed, {'recipe'}),
                'editorialSources': {'recipe.md': release.digest(source.read_bytes())},
                'reviewedFiles': files, 'referencedVisuals': visuals,
            }))
            responses = {'data.json': release.json_bytes(published),
                         'index.html': (directory / 'index.html').read_bytes()}
            with patch.object(release, 'REFERENCE', reference):
                result = release.check_first_publication(directory, responses.__getitem__)
                self.assertEqual(result['status'], 'reviewed recipe release')
                responses['index.html'] = b'<h1>Guide</h1><svg><circle r="3"/></svg>'
                with self.assertRaisesRegex(ValueError, 'public preimage'):
                    release.check_first_publication(directory, responses.__getitem__)
                responses['data.json'] = release.json_bytes(reviewed)
                responses['index.html'] = (directory / 'index.html').read_bytes()
                self.assertEqual(release.check_first_publication(directory, responses.__getitem__)['status'],
                                 'reviewed recipe release')
