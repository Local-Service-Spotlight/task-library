"""Compare the first publication of the two reviewed recipes with the native reference build."""
from datetime import datetime
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
import re
from zipfile import ZipFile


REFERENCE = Path(__file__).with_name('reviewed-recipe-release.json')
PUBLIC_BASE = 'https://local-service-spotlight.github.io/task-library/'


def digest(raw):
    return sha256(raw).hexdigest()


def json_bytes(value):
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(',', ':')).encode()


def one_stamp(raw, prefix, stamp, suffix):
    field = prefix + stamp.encode() + suffix
    if raw.count(field) != 1:
        raise ValueError('Expected exactly one generated date in its designated field')
    return raw.replace(field, prefix + b'{build date}' + suffix, 1)


def inspect_payload(directory):
    root = Path(directory)
    data = json.loads((root / 'data.json').read_bytes())
    date = data['updated']
    datetime.strptime(date, '%B %d, %Y')
    run_time = data['executionHistory']['asOf']
    queue_time = json.loads((root / 'verification-queue.json').read_bytes())['generatedAt']
    terms = {'data.json': ('updated', date), 'executions.json': ('asOf', run_time),
             'learning-paths.json': ('libraryUpdated', date), 'packs/index.json': ('updated', date),
             'verification-queue.json': ('generatedAt', queue_time)}
    manifest = {}
    svg = {}
    for path in sorted(root.rglob('*')):
        if path.is_symlink():
            raise ValueError(f'Unexpected linked output: {path.name}')
        if path.is_dir():
            continue
        name = path.relative_to(root).as_posix()
        raw = path.read_bytes()
        if name.endswith('.html'):
            for index, source in enumerate(re.findall(rb'<svg\b.*?</svg\s*>', raw, re.I | re.S), 1):
                svg[f'{name}#inline-svg-{index}'] = digest(source)
        if name in terms or name == 'meta-orbits.json':
            doc = json.loads(raw)
            if name == 'meta-orbits.json':
                key, stamp = 'generatedAt', doc['generatedAt']
            else:
                key, stamp = terms[name]
            if key in {'generatedAt', 'asOf'}:
                datetime.fromisoformat(stamp)
            if doc[key] != stamp:
                raise ValueError(f'Inconsistent build date: {name}')
            doc[key] = '{build date}'
            if name == 'data.json':
                datetime.fromisoformat(run_time)
                doc['executionHistory']['asOf'] = '{build date}'
            raw = json_bytes(doc)
        elif name == 'library-index.html':
            raw = one_stamp(raw, b'Updated ', date, b'.</p>')
        elif name == 'verification-queue.html':
            raw = one_stamp(raw, b'Generated ', queue_time, b'. Download')
        elif name.endswith('.zip'):
            members = {}
            with ZipFile(BytesIO(raw)) as archive:
                for member in archive.infolist():
                    key = member.filename
                    if key in members or member.is_dir() or Path(key).suffix not in {'.md', '.json'}:
                        raise ValueError(f'Unexpected member in {name}: {key}')
                    content = archive.read(member)
                    if key.count('/') == 1 and key.endswith('/README.md'):
                        if name.startswith('packs/'):
                            content = one_stamp(content, b'(library updated ', date, b').')
                        else:
                            content = one_stamp(content, b'Library snapshot: ', date, b'. This archive')
                    if name.startswith('packs/') and key.endswith('/MANIFEST.json'):
                        doc = json.loads(content)
                        if doc['library_updated'] != date:
                            raise ValueError(f'Inconsistent build date: {name}')
                        doc['library_updated'] = '{build date}'
                        content = json_bytes(doc)
                    members[key] = digest(content)
            raw = json_bytes(members)
        manifest[name] = digest(raw)
    return manifest, svg


def recipe_hashes(data, names):
    return {task['slug']: digest(task['content'].encode())
            for category in data['categories'] for task in category['tasks'] if task['slug'] in names}


def check_first_publication(directory, read_public):
    reference = json.loads(REFERENCE.read_bytes())
    source_root = REFERENCE.parent.parent
    if any(not (source_root / path).is_file() or digest((source_root / path).read_bytes()) != expected
           for path, expected in reference['editorialSources'].items()):
        return {'status': 'other editorial revision'}
    wanted = reference['reviewedRecipes']
    previous = recipe_hashes(json.loads(read_public('data.json')), wanted)
    if previous == wanted:
        return {'status': 'reviewed recipes already published'}
    if previous != reference['previousRecipes']:
        raise ValueError('Public recipes differ from both reviewed states; review the current release')
    generated = json.loads((Path(directory) / 'data.json').read_bytes())
    if recipe_hashes(generated, wanted) != wanted:
        raise ValueError('Built recipes differ from the reviewed instructions')
    files, svg = inspect_payload(directory)
    different = sorted(name for name in set(files) | set(reference['reviewedFiles'])
                       if files.get(name) != reference['reviewedFiles'].get(name))
    if different or svg != reference['referencedVisuals']:
        raise ValueError(f'Generated files differ from reviewed release: {different}, check visual sources')
    live_svg = {}
    for name in sorted({key.split('#')[0] for key in svg}):
        raw = read_public(name)
        for index, source in enumerate(re.findall(rb'<svg\b.*?</svg\s*>', raw, re.I | re.S), 1):
            live_svg[f'{name}#inline-svg-{index}'] = digest(source)
    if live_svg != svg:
        raise ValueError('Referenced visual sources differ from the public preimage')
    return {'status': 'reviewed first publication', 'nativeFiles': len(files),
            'generatedContentSha256': digest(json_bytes(files)), 'retainedVisuals': svg}
