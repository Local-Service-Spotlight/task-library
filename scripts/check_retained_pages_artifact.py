"""Check a frozen Task Library Pages archive against an independently reviewed receipt.

This site-specific check supports the two editorial recipes and their generated
tables/downloads using the existing, unchanged rendering code. It cannot admit
new media, a new path, a new renderer or an unreviewed asset. It does not deploy.
"""
import argparse
import concurrent.futures
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import re
import subprocess
import tarfile
import urllib.request


ORIGIN = 'https://local-service-spotlight.github.io/task-library/'
LEDGER_API = 'repos/Local-Service-Spotlight/agent-runtime/contents/fleet/website/PHOTO-TAKEDOWNS.md'
PER_FILE = 12 * 1024 * 1024
TOTAL = 48 * 1024 * 1024
REVIEWED_OUTPUTS = {
    'data.json', 'executions.json', 'learning-paths.json', 'library-index.html',
    'meta-orbits.json', 'packs/index.json', 'verification-queue.csv',
    'verification-queue.html', 'verification-queue.json',
    'TaskLibrary-Skills-all.zip', 'TaskLibrary-Skills-ready.zip',
    'packs/dealcon.zip', 'packs/digital-plumbing.zip', 'packs/dollar-a-day.zip',
    'packs/website-qa.zip', 'packs/wichita-google-ads.zip',
}
SHA = re.compile(r'[0-9a-f]{64}')


def digest(blob):
    return hashlib.sha256(blob).hexdigest()


def need(condition, message):
    if not condition:
        raise ValueError(message)


def file_name(name):
    name = name.removeprefix('./')
    need(re.fullmatch(r'[A-Za-z0-9/_+.\-]+', name) and
         str(PurePosixPath(name)) == name and not name.startswith('/') and
         '..' not in PurePosixPath(name).parts, 'invalid path in artifact or manifest')
    return name


def decode_manifest(raw, expected_sha):
    need(digest(raw) == expected_sha, 'independent manifest digest mismatch')
    def unique(pairs):
        out = {}
        for k, v in pairs:
            need(k not in out, 'duplicate manifest key')
            out[k] = v
        return out
    r = json.loads(raw, object_pairs_hook=unique)
    need(r['schema'] == 'task-library-pages-reviewed-tree-v1' and
         r['origin'] == ORIGIN, 'incorrect site or receipt version')
    before, after = r['preimage'], r['candidate']
    need(set(before) == set(after) and 0 < len(before) <= 150 and
         {'index.html','app.js','training.js','training.css','data.json'} <= set(after),
         'changed site inventory or incomplete reviewed renderer')
    need(all(isinstance(v, str) and SHA.fullmatch(v) for v in
             [*before.values(), *after.values(), r['takedownsSha256'], r['artifactTarSha256'], r['visualEvidenceSha256'], *r['sourceVisualSha256']]),
         'invalid hash in reviewed manifest')
    for name in before:
        file_name(name)
        need(before[name] == after[name] or name in REVIEWED_OUTPUTS,
             'change outside reviewed generated outputs: ' + name)
    need(r['sourceVisualSha256'] and len(set(r['sourceVisualSha256']))==len(r['sourceVisualSha256']),
         'missing or duplicate reviewed visual-source hashes')
    return r


def check_tar(file, reviewed):
    found = {}
    directories = set()
    allowed_dirs = {str(d) for name in reviewed for d in PurePosixPath(name).parents}
    total = 0
    with tarfile.open(fileobj=file, mode='r:') as archive:
        for entry in archive:
            if entry.isdir():
                name = '.' if entry.name in ('.', './') else file_name(entry.name.rstrip('/'))
                need(name in allowed_dirs and name not in directories, 'unexpected directory')
                directories.add(name)
                continue
            name = file_name(entry.name)
            need(entry.isfile() and not entry.issparse() and name not in found and
                 name in reviewed, 'unexpected, linked or duplicate artifact member: ' + name)
            need(entry.mode & 0o7000 == 0, 'unexpected special access modes')
            need(0 <= entry.size <= PER_FILE, 'oversized artifact member')
            total += entry.size
            need(total <= TOTAL, 'oversized site archive')
            with archive.extractfile(entry) as member:
                found[name] = digest(member.read())
    need(found == reviewed, 'candidate bytes or file inventory changed')
    return found


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        raise ValueError('unexpected redirect at published preimage: ' + req.full_url)


def read_site(name):
    url = ORIGIN + name
    request = urllib.request.Request(url, headers={'Accept-Encoding':'identity',
                                                  'User-Agent':'Task-Library-release-check'})
    with urllib.request.build_opener(NoRedirect()).open(request, timeout=45) as response:
        need(response.status == 200 and response.geturl() == url, 'wrong public preimage')
        body = response.read(PER_FILE + 1)
    need(len(body) <= PER_FILE, 'oversized public preimage')
    return digest(body)


def check_visuals(raw, reviewed):
    need(digest(raw) == reviewed['visualEvidenceSha256'], 'visual evidence changed')
    evidence = json.loads(raw)
    need(set(evidence['sourceVisuals'].values()) == set(reviewed['sourceVisualSha256']),
         'source visuals differ from reviewed comparison')


def check_ledger(ledger, reviewed):
    # A changed ledger requires a new independent comparison, even for an edit
    # expected to add no photo. Actual bytes come from the private source below.
    need(digest(ledger) == reviewed['takedownsSha256'], 'changed current photo takedown ledger')
    hashes = set(re.findall(rb'(?<![0-9a-fA-F])[0-9a-fA-F]{64}(?![0-9a-fA-F])', ledger))
    candidate = set(reviewed['candidate'].values()) | set(reviewed['sourceVisualSha256'])
    need(not {v.decode().lower() for v in hashes} & candidate, 'takedown hash matched')


def digest_tar(file):
    size = os.fstat(file.fileno()).st_size
    need(0 < size <= TOTAL + 2 * 1024 * 1024, 'invalid Pages artifact size')
    file.seek(0)
    value = hashlib.file_digest(file, 'sha256').hexdigest()
    file.seek(0)
    return value


def verified_tar(file, manifest):
    tar_sha = digest_tar(file)
    need(tar_sha == manifest['artifactTarSha256'], 'archive differs from independently reviewed tar')
    candidate = check_tar(file, manifest['candidate'])
    need(digest_tar(file) == tar_sha, 'artifact changed during inspection')
    return candidate, tar_sha


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--artifact-tar', required=True, type=Path)
    parser.add_argument('--reviewed-manifest', required=True, type=Path)
    parser.add_argument('--visual-evidence', required=True, type=Path)
    parser.add_argument('--expected-manifest-sha256', required=True,
                        help='independent release owner digest, separate from this artifact')
    args = parser.parse_args()
    manifest = decode_manifest(args.reviewed_manifest.read_bytes(), args.expected_manifest_sha256)
    check_visuals(args.visual_evidence.read_bytes(), manifest)
    with args.artifact_tar.open('rb') as file:
        candidate, tar_sha = verified_tar(file, manifest)
    names = sorted(manifest['preimage'])
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        observed = dict(zip(names, pool.map(read_site, names)))
    need(observed == manifest['preimage'], 'published preimage changed; reacquire rollback copy')
    # Use the current caller's already authorized, read-only source route. A
    # public runner without that private source must stop; never switch origins.
    result = subprocess.run(['gh', 'api', '-H', 'Accept: application/vnd.github.raw+json',
                             LEDGER_API], check=True, stdout=subprocess.PIPE)
    check_ledger(result.stdout, manifest)
    with args.artifact_tar.open('rb') as file:
        need(digest_tar(file) == tar_sha, 'artifact changed during live comparison')
    print(json.dumps({'status':'EXACT_REVIEWED_BYTES_VERIFIED',
                      'origin':ORIGIN, 'files':len(candidate),
                      'manifestSha256':args.expected_manifest_sha256,
                      'takedownsSha256':digest(result.stdout),
                      'artifactTarSha256':tar_sha}))


if __name__ == '__main__':
    main()
