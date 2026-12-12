const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

// Usage: node scripts/check_training_plan_provenance.cjs <training.html URL> <new evidence directory> <historical plan JSON>
// Reuses installed Playwright. The supplied historical file and all outputs stay outside the public repository.
// Optional PLAYWRIGHT_CHANNEL=chrome selects an already-installed Chrome; no browser is installed by this script.
const target = new URL(process.argv[2]);
if (!['http:', 'https:'].includes(target.protocol)) throw new Error('Use an HTTP(S) training page URL.');
if (!process.argv[3] || !process.argv[4]) throw new Error('Supply a new evidence directory and the original historical plan file.');
const qa = path.resolve(process.argv[3]);
const historicalFile = path.resolve(process.argv[4]);
const repo = path.resolve(__dirname, '..');
const insideRepo = file => file === repo || file.startsWith(repo + path.sep);
if (insideRepo(qa) || insideRepo(historicalFile)) throw new Error('Keep historical inputs and browser evidence outside the public repository.');
if (fs.existsSync(qa)) throw new Error('Evidence directory already exists; preserve previous results and use a new directory.');
fs.mkdirSync(qa, { recursive: true });
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const historicalBytes = fs.readFileSync(historicalFile);
const historical = JSON.parse(historicalBytes);
const provenanceFields = ['libraryVersion', 'libraryUpdated', 'frameworkVersion', 'frameworkAcceptance'];
const hasOwn = (value, key) => Object.prototype.hasOwnProperty.call(value, key);
const clone = value => JSON.parse(JSON.stringify(value));
const results = {
  target: target.href,
  startedAt: new Date().toISOString(),
  historicalInput: { file: historicalFile, bytes: historicalBytes.length, sha256: hash(historicalBytes) },
  checks: [], downloads: [], screenshots: [], errors: [], outboundRequests: [],
  scope: 'Saved library/framework provenance only. Current lesson/material hashes and links remain current metadata. Browser viewports, not physical-phone or learner testing.'
};
function pass(viewport, name) { results.checks.push({ viewport, name, result: 'PASS' }); }
function checkProvenance(actual, expected) {
  for (const key of provenanceFields) {
    assert.equal(hasOwn(actual, key), hasOwn(expected, key), key + ' presence must be preserved');
    if (hasOwn(expected, key)) assert.deepEqual(actual[key], expected[key], key + ' must be preserved');
  }
}
async function loadPage(context) {
  const page = await context.newPage();
  page.on('pageerror', error => results.errors.push(error.message));
  const url = new URL(target); url.searchParams.delete('path');
  await page.goto(url.href, { waitUntil: 'networkidle' });
  await page.locator('.path-choice').first().click();
  await page.locator('#path-detail').waitFor({ state: 'visible' });
  assert.equal(await page.locator('audio,video,iframe').count(), 0);
  return page;
}
async function importPlan(page, value, expectedMessage = 'Saved plan reopened') {
  const details = page.locator('.import-plan');
  if (!await details.evaluate(element => element.open)) await details.locator('summary').click();
  await page.locator('#import-session').setInputFiles(typeof value === 'string' ? value : {
    name: 'source-provenance-check.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(value))
  });
  await page.waitForFunction(() => document.getElementById('import-session').value === '');
  assert((await page.locator('#plan-message').textContent()).startsWith(expectedMessage));
}
async function downloadPlan(page, name) {
  const event = page.waitForEvent('download');
  await page.locator('#download-session').click();
  const download = await event;
  const file = path.join(qa, name + '.json');
  assert.equal(fs.existsSync(file), false, 'Do not overwrite previous downloads');
  await download.saveAs(file);
  const bytes = fs.readFileSync(file);
  results.downloads.push({ file: path.basename(file), bytes: bytes.length, sha256: hash(bytes) });
  return { file, bytes, plan: JSON.parse(bytes) };
}
async function screenshot(page, name) {
  await page.screenshot({ path: path.join(qa, name) });
  results.screenshots.push({ file: name, sha256: hash(fs.readFileSync(path.join(qa, name))) });
}
async function assertCurrentPath(page, data, pathId) {
  const current = data.paths.find(item => item.id === pathId);
  assert(current, 'Historical fixture must use a current path');
  assert.equal(await page.locator('#path-title').textContent(), current.title);
  assert.equal(await page.locator('#exercise-prompt').textContent(), current.exercise.prompt);
  assert((await page.locator('#path-triangle').textContent()).startsWith(current.governingTriangle));
  assert((await page.locator('#framework-reference').textContent()).includes(data.framework.version));
  assert.equal(await page.locator('a[href^="https://invalid.example/"]').count(), 0);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
}
async function main() {
  const browser = await chromium.launch({ headless: true, args: ['--mute-audio'], ...(process.env.PLAYWRIGHT_CHANNEL ? { channel: process.env.PLAYWRIGHT_CHANNEL } : {}) });
  try {
    for (const viewport of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
      const label = viewport.width + 'x' + viewport.height;
      const context = await browser.newContext({ viewport, acceptDownloads: true });
      await context.addInitScript(() => {
        document.addEventListener('play', event => {
          if (event.target instanceof HTMLMediaElement) { event.target.muted = true; event.target.volume = 0; event.target.pause(); }
        }, true);
      });
      await context.route('**/*', route => {
        const url = new URL(route.request().url());
        if (url.origin !== target.origin) { results.outboundRequests.push(url.href); return route.abort(); }
        return route.continue();
      });
      let page = await loadPage(context);
      const data = await page.evaluate(async () => (await fetch('learning-paths.json')).json());
      const fresh = await downloadPlan(page, label + '-new-plan');
      checkProvenance(fresh.plan, {
        libraryVersion: data.version,
        libraryUpdated: data.libraryUpdated,
        frameworkVersion: data.framework.version,
        frameworkAcceptance: {
          status: data.framework.acceptanceStatus,
          decisionDate: data.framework.decisionDate,
          decisionTimezone: data.framework.decisionTimezone,
          acceptingCommit: data.framework.acceptingCommit,
          sourceReference: data.framework.sourceReference,
          appliesTo: 'Canonical operational framework only; not approval of these teaching paths.'
        }
      });
      await page.close();
      page = await loadPage(context);
      await importPlan(page, fresh.file);
      const reopenedFresh = await downloadPlan(page, label + '-new-plan-reopened');
      assert.deepEqual(reopenedFresh.bytes, fresh.bytes);
      assert.equal(await page.locator('#source-warning').isVisible(), false);
      await screenshot(page, label + '-new-plan.png');
      pass(label, 'Current new plan survives actual download, closed-page reopen and byte-identical re-export');

      await importPlan(page, historicalFile);
      await assertCurrentPath(page, data, historical.pathId);
      assert((await page.locator('#source-warning').textContent()).includes('framework changed'));
      const firstOld = await downloadPlan(page, label + '-historical-plan');
      checkProvenance(firstOld.plan, historical);
      assert(firstOld.plan.reviewWarnings.some(value => value.includes('framework changed')));
      for (let reopen = 1, previous = firstOld; reopen <= 2; reopen++) {
        await page.close(); page = await loadPage(context);
        await importPlan(page, previous.file);
        assert((await page.locator('#source-warning').textContent()).includes('framework changed'));
        await assertCurrentPath(page, data, historical.pathId);
        previous = await downloadPlan(page, label + '-historical-reopen-' + reopen);
        checkProvenance(previous.plan, historical);
        assert(previous.plan.reviewWarnings.some(value => value.includes('framework changed')));
      }
      await page.locator('#source-warning').scrollIntoViewIfNeeded();
      await screenshot(page, label + '-historical-warning.png');
      await page.emulateMedia({ media: 'print' });
      assert.equal(await page.locator('#source-warning').isVisible(), true);
      await page.emulateMedia({ media: 'screen' });
      await page.locator('#present-session').click();
      assert((await page.locator('#slide-content').textContent()).includes('framework changed'));
      await screenshot(page, label + '-historical-presentation.png');
      await page.keyboard.press('Escape');
      pass(label, 'Exact historical framework/library metadata and warning survive two fresh reopens; current path, print and presentation retain the distinction');

      const warningBeforeEdits = await page.locator('#source-warning').textContent();
      await page.locator('#session-audience').fill('Synthetic provenance review audience');
      await page.locator('#session-goal').fill('Retain the saved framework without claiming a review');
      await page.locator('#session-minutes').selectOption('10');
      const moveDown = page.locator('.lesson-order button[data-direction="down"]:enabled').first();
      if (await moveDown.count()) await moveDown.click();
      assert.equal(await page.locator('#source-warning').textContent(), warningBeforeEdits);
      const edited = await downloadPlan(page, label + '-historical-edited');
      checkProvenance(edited.plan, historical);
      for (const invalid of [{ ...edited.plan, privateInstructorAnswers: 'Not an allowed field' }, { ...edited.plan, frameworkAcceptance: null }]) {
        await importPlan(page, invalid, 'Plan not imported:');
        assert.equal(await page.locator('#session-audience').inputValue(), 'Synthetic provenance review audience');
        assert.equal(await page.locator('#source-warning').textContent(), warningBeforeEdits);
      }
      const afterInvalid = await downloadPlan(page, label + '-invalid-import-preserved');
      assert.deepEqual(afterInvalid.bytes, edited.bytes);
      await page.locator('.path-choice').first().click();
      const reset = await downloadPlan(page, label + '-fresh-path-reset');
      checkProvenance(reset.plan, fresh.plan);
      assert.equal(await page.locator('#source-warning').isVisible(), false);
      pass(label, 'Edits retain historical warnings; invalid imports preserve the plan; selecting a fresh path resets provenance');

      const incompleteCases = [];
      const absent = clone(fresh.plan);
      for (const key of provenanceFields) delete absent[key];
      incompleteCases.push(['all-absent', absent]);
      for (const key of provenanceFields) {
        const missing = clone(fresh.plan); delete missing[key];
        incompleteCases.push(['absent-' + key, missing]);
      }
      incompleteCases.push(['partial-acceptance', { ...clone(fresh.plan), frameworkAcceptance: { status: fresh.plan.frameworkAcceptance.status } }]);
      incompleteCases.push(['null-empty', { ...clone(fresh.plan), libraryVersion: '', libraryUpdated: null, frameworkVersion: null,
        frameworkAcceptance: Object.fromEntries(Object.keys(fresh.plan.frameworkAcceptance).map(key => [key, null])) }]);
      for (const [name, saved] of incompleteCases) {
        await importPlan(page, saved);
        assert((await page.locator('#source-warning').textContent()).includes('incomplete'));
        const first = await downloadPlan(page, label + '-' + name);
        checkProvenance(first.plan, saved);
        await page.close(); page = await loadPage(context);
        await importPlan(page, first.file);
        assert((await page.locator('#source-warning').textContent()).includes('incomplete'));
        const second = await downloadPlan(page, label + '-' + name + '-reopened');
        checkProvenance(second.plan, saved);
        assert.deepEqual(second.bytes, first.bytes);
      }
      pass(label, 'Absent, partial, null and empty permitted provenance stays unchanged and warns after re-export/reopen');

      for (const [key, replacement] of [['acceptingCommit', '0'.repeat(40)], ['status', 'Historical status for regression'], ['sourceReference', 'https://invalid.example/do-not-fetch']]) {
        const changed = clone(fresh.plan); changed.frameworkAcceptance[key] = replacement;
        changed.lessons[0].taskLibraryUrl = 'https://invalid.example/not-a-guide';
        changed.lessons[0].article = 'https://invalid.example/not-an-article';
        changed.exercise = { prompt: 'Untrusted imported exercise', deliverable: 'Untrusted', checks: ['Untrusted'] };
        await importPlan(page, changed);
        assert((await page.locator('#source-warning').textContent()).includes('framework changed'));
        await assertCurrentPath(page, data, changed.pathId);
        const first = await downloadPlan(page, label + '-changed-' + key);
        checkProvenance(first.plan, changed);
        const currentLesson = data.tasks.find(task => task.slug === first.plan.lessons[0].slug);
        assert.equal(first.plan.lessons[0].taskLibraryUrl, currentLesson.taskLibraryUrl);
        await page.close(); page = await loadPage(context);
        await importPlan(page, first.file);
        assert((await page.locator('#source-warning').textContent()).includes('framework changed'));
        const second = await downloadPlan(page, label + '-changed-' + key + '-reopened');
        checkProvenance(second.plan, changed);
      }
      for (const key of ['libraryVersion', 'libraryUpdated']) {
        const changed = clone(fresh.plan);
        changed[key] = key === 'libraryVersion'
          ? (typeof fresh.plan.libraryVersion === 'number' ? fresh.plan.libraryVersion + 1 : 'different-library-version-for-regression')
          : '2000-01-01T00:00:00Z';
        assert.notEqual(changed[key], fresh.plan[key]);
        await importPlan(page, changed);
        let warning = await page.locator('#source-warning').textContent();
        assert(warning.includes('library metadata changed'));
        assert(!warning.includes('framework changed'));
        const first = await downloadPlan(page, label + '-changed-' + key);
        checkProvenance(first.plan, changed);
        assert(first.plan.reviewWarnings.some(value => value.includes('library metadata changed')));
        await page.close(); page = await loadPage(context);
        await importPlan(page, first.file);
        warning = await page.locator('#source-warning').textContent();
        assert(warning.includes('library metadata changed'));
        assert(!warning.includes('framework changed'));
        const second = await downloadPlan(page, label + '-changed-' + key + '-reopened');
        checkProvenance(second.plan, changed);
        assert.deepEqual(second.bytes, first.bytes);
      }
      pass(label, 'Library version-only and date-only changes retain separate warnings across actual download, closed-page reopen and re-export');
      const reordered = clone(fresh.plan);
      reordered.frameworkAcceptance = Object.fromEntries(Object.entries(reordered.frameworkAcceptance).reverse());
      await importPlan(page, reordered);
      assert.equal(await page.locator('#source-warning').isVisible(), false);
      const reorderedExport = await downloadPlan(page, label + '-reordered-acceptance');
      checkProvenance(reorderedExport.plan, reordered);
      pass(label, 'Same-version acceptance changes warn persistently; property order does not; imported provenance URLs and exercises never govern the live path');
      await context.close();
    }
    assert.equal(results.errors.length, 0);
    assert.equal(results.outboundRequests.length, 0);
    assert.equal(hash(fs.readFileSync(historicalFile)), results.historicalInput.sha256);
    results.result = 'PASS';
  } finally { await browser.close(); }
}
main().catch(error => { results.result = 'FAIL'; results.failure = error.stack; process.exitCode = 1; }).finally(() => {
  results.endedAt = new Date().toISOString();
  fs.writeFileSync(path.join(qa, 'browser-review.json'), JSON.stringify(results, null, 2) + '\n', { flag: 'wx' });
  console.log(JSON.stringify(results, null, 2));
});
