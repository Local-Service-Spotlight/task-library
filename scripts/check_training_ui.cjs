const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const os = require('node:os');
// Usage: node scripts/check_training_ui.cjs <training.html URL> [output directory]
// Requires an already-installed Playwright and Chromium; never installs dependencies.
// The /task-library/ route is simulated on this same origin by serving the provided source directory.
const target = new URL(process.argv[2] || 'http://127.0.0.1:8769/training.html');
if (!['http:', 'https:'].includes(target.protocol)) throw new Error('Use an HTTP(S) training page URL.');
const qa = process.argv[3] ? path.resolve(process.argv[3]) : fs.mkdtempSync(path.join(os.tmpdir(), 'task-library-ui-'));
const preview = new URL('/task-library/training.html', target.origin).href;
const sourceBase = new URL('./', target).pathname;
const results = {checks: [], screenshots: [], errors: [], outboundRequests: []};
function pass(name) { results.checks.push({name, result:'PASS'}); }
async function main() {
  fs.mkdirSync(qa, {recursive:true});
  const browser = await chromium.launch({headless:true, args:['--mute-audio'],
    ...(process.env.PLAYWRIGHT_CHANNEL ? {channel:process.env.PLAYWRIGHT_CHANNEL} : {})});
  try {
    const context = await browser.newContext({viewport:{width:1280,height:900},acceptDownloads:true});
    await context.addInitScript(() => {document.addEventListener('play', e => { if (e.target instanceof HTMLMediaElement) {e.target.muted=true;e.target.volume=0;e.target.pause();}}, true);});
    await context.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin !== target.origin) { results.outboundRequests.push(url.href); return route.abort(); }
      if (url.pathname.startsWith('/task-library/')) {
        url.pathname = sourceBase + url.pathname.slice('/task-library/'.length);
        return route.continue({url:url.href});
      }
      return route.continue();
    });
    const page = await context.newPage();
    page.on('pageerror', error => results.errors.push(error.message));
    const libraryEntry = await context.newPage();
    await libraryEntry.goto(new URL('/task-library/', target.origin).href, {waitUntil:'domcontentloaded'});
    const teachingEntry = libraryEntry.locator('a[href="training.html"]');
    assert.equal(await teachingEntry.getAttribute('target'), '_blank');
    assert((await teachingEntry.getAttribute('rel')).split(/\s+/).includes('noopener'));
    assert((await teachingEntry.getAttribute('aria-label')).includes('new tab'));
    const libraryEntryURL = libraryEntry.url();
    const entryPopupPromise = libraryEntry.waitForEvent('popup');
    await teachingEntry.click();
    const entryPopup = await entryPopupPromise;
    await entryPopup.locator('.path-choice').first().waitFor();
    assert.equal(libraryEntry.url(), libraryEntryURL);
    assert.equal(entryPopup.url(), preview);
    assert.equal(await entryPopup.evaluate(()=>window.opener), null);
    await entryPopup.close();
    await libraryEntry.close();
    pass('Dashboard teaching entry opens a separate protected-opener tab');
    await page.goto(preview+'?path=unknown', {waitUntil:'networkidle'});
    await page.locator('#route-message').waitFor({state:'visible'});
    assert.equal(await page.locator('#path-detail').isVisible(),false);
    pass('Unknown path explicitly rejected without substitute');
    const data = await page.evaluate(async()=> (await fetch('learning-paths.json')).json());
    assert.equal(await page.locator('.path-choice').count(),data.paths.length);
    for (const teachingPath of data.paths) {
      await page.goto(preview+'?path='+encodeURIComponent(teachingPath.id), {waitUntil:'networkidle'});
      assert.equal(await page.locator('#path-title').textContent(),teachingPath.title);
      assert.equal(await page.locator('.lesson-card').count(),teachingPath.lessonSlugs.length);
      assert.equal(new URL(await page.locator('#path-permalink').evaluate(e=>e.href)).searchParams.get('path'),teachingPath.id);
    }
    pass('Every generated teaching-path deep link resolves to its own path');
    for (const session of data.practiceSessions || []) {
      const url = new URL(preview);
      url.searchParams.set('path', session.pathId);
      url.searchParams.set('practice', session.id);
      await page.goto(url.href, {waitUntil:'networkidle'});
      assert.equal(await page.locator('#practice-choice').inputValue(), session.id);
      assert.equal(await page.locator('#practice-title').textContent(), session.title);
      assert.equal(new URL(await page.locator('#path-permalink').evaluate(e=>e.href)).searchParams.has('practice'), false);
      await page.locator('#practice-reference summary').click();
      assert.equal(await page.locator('#practice-inputs p').first().textContent(), session.steps[0].instruction);
      await page.locator('#practice-first-attempt').fill('Unsaved draft for routing check');
      await page.locator('#practice-choice').selectOption('');
      assert.equal(new URL(page.url()).searchParams.has('practice'), false);
      await page.locator('#practice-shortcuts button').filter({hasText: session.title}).click();
      assert.equal(new URL(page.url()).searchParams.get('practice'), session.id);
      assert.equal(await page.locator('#practice-first-attempt').inputValue(), 'Unsaved draft for routing check');
      const other = data.paths.find(p => p.id !== session.pathId);
      url.searchParams.set('path', other.id);
      await page.goto(url.href, {waitUntil:'networkidle'});
      assert.equal(await page.locator('#practice-detail').isVisible(), false);
      assert.equal(await page.locator('#route-message').isVisible(), true);
      pass('Practice link, writing reference, draft recovery and wrong-path rejection: ' + session.id);
    }
    await page.goto(preview, {waitUntil:'networkidle'});
    assert.equal(await page.getByRole('link',{name:'Browse tasks'}).evaluate(e=>e.href),new URL('/task-library/',target.origin).href);
    const fallbackPage=await context.newPage();
    const fallbackData=JSON.parse(JSON.stringify(data));
    const fallbackTask=fallbackData.tasks.find(t=>t.slug===data.paths[0].lessonSlugs[0]);
    delete fallbackTask.taskLibraryUrl;
    await fallbackPage.route('**/learning-paths.json',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(fallbackData)}));
    await fallbackPage.goto(preview+'?path='+data.paths[0].id,{waitUntil:'networkidle'});
    assert.equal(await fallbackPage.locator('#lesson-list a').first().evaluate(e=>e.href),new URL('/task-library/',target.origin).href+'?task='+encodeURIComponent(fallbackTask.slug));
    await fallbackPage.close();
    pass('Deployed /task-library/ subpath browse and missing task-link fallback remain in library');
    await page.screenshot({path:path.join(qa,'training-desktop-1280x900.png')});
    results.screenshots.push('training-desktop-1280x900.png');
    await page.locator('.path-choice').first().click();
    assert.equal(await page.locator('#path-title').textContent(),data.paths[0].title);
    assert.equal(await page.evaluate(()=>document.activeElement.id),'path-title');
    assert.equal(await page.locator('.lesson-card').count(),data.paths[0].lessonSlugs.length);
    assert((await page.locator('#framework-reference').textContent()).includes(data.framework.acceptanceStatus));
    assert((await page.locator('#framework-reference').textContent()).includes('does not mean these teaching paths are owner-approved'));
    await page.screenshot({path:path.join(qa,'training-desktop-path-full.png'),fullPage:true});
    results.screenshots.push('training-desktop-path-full.png');
    pass('Dynamic path selection and focus');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
    assert.equal(await page.locator('audio,video').count(),0);
    pass('Desktop no horizontal overflow and no media players');
    await page.locator('#session-audience').fill('');
    assert.equal(await page.locator('#present-session').isDisabled(),true);
    assert.equal(await page.locator('#download-session').isDisabled(),true);
    await page.locator('#session-audience').fill('Workshop test group');
    await page.locator('#session-goal').fill('Bring back one checked result');
    await page.locator('#session-minutes').selectOption('60');
    assert.equal(await page.locator('#custom-warning').isVisible(),true);
    pass('Audience/result required and customization warning');
    const guide = page.locator('#lesson-list a').first();
    assert.equal(await guide.getAttribute('target'),'_blank');
    assert.equal(await guide.getAttribute('rel'),'noopener noreferrer');
    assert((await guide.getAttribute('aria-label')).includes('opens in a new tab'));
    const originalGuideURL = await guide.getAttribute('href');
    await guide.evaluate((element,url)=>{element.href=url;},preview+'?source-link-qa');
    const popupEvent=page.waitForEvent('popup');
    await guide.click();
    const popup=await popupEvent; await popup.waitForLoadState(); await popup.close();
    await guide.evaluate((element,url)=>{element.href=url;},originalGuideURL);
    assert.equal(await page.locator('#session-audience').inputValue(),'Workshop test group');
    assert.equal(await page.locator('#session-goal').inputValue(),'Bring back one checked result');
    pass('Source links open new tabs with current customized plan retained');
    const boxes=page.locator('.lesson-select input');
    for(let i=0;i<await boxes.count();i++) await boxes.nth(i).uncheck();
    assert.equal(await page.locator('#present-session').isDisabled(),true);
    await boxes.first().check();
    pass('Zero-selected lesson guard');
    await page.locator('.add-lesson summary').click();
    const extra=data.tasks.find(task=>!data.paths[0].lessonSlugs.includes(task.slug));
    await page.locator('#lesson-search').fill(extra.title);
    await page.locator('#lesson-option').selectOption(extra.slug);
    await page.locator('#add-lesson').click();
    assert.equal(await page.locator('.lesson-card').count(),data.paths[0].lessonSlugs.length+1);
    assert.equal(await page.locator(`#lesson-option option[value="${extra.slug}"]`).count(),0);
    assert.equal(await page.evaluate(()=>document.activeElement.id),'lesson-option');
    await page.locator(`button[data-slug="${extra.slug}"][data-direction="up"]`).click();
    pass('Search/add duplicate guard and reorder focus');
    const downloadEvent=page.waitForEvent('download');
    await page.locator('#download-session').click();
    const download=await downloadEvent;
    const downloaded=path.join(qa,'session-test-plan.json');
    await download.saveAs(downloaded);
    const plan=JSON.parse(fs.readFileSync(downloaded,'utf8'));
    assert.equal(plan.publicOnly,true);assert.equal(plan.customized,true);assert.equal(plan.audience,'Workshop test group');assert.equal(plan.goal,'Bring back one checked result');assert.equal(plan.sessionMinutes,60);assert.equal(plan.lessons.length,2);
    assert.equal(plan.frameworkAcceptance.status,data.framework.acceptanceStatus);
    assert.equal(plan.frameworkAcceptance.acceptingCommit,data.framework.acceptingCommit);
    for(const lesson of plan.lessons){const current=data.tasks.find(t=>t.slug===lesson.slug);assert.equal(lesson.contentSha256,current.contentSha256);assert.equal(lesson.taskLibraryUrl,current.taskLibraryUrl);}
    assert(plan.reviewWarnings.length>0);
    pass('Actual JSON download selected identities/hashes/current links and customization');
    await page.locator('#present-session').click();
    assert.equal(await page.locator('#presentation').evaluate(e=>e.open),true);
    assert.equal(await page.evaluate(()=>document.activeElement.id),'exit-presentation');
    await page.keyboard.press('ArrowRight');
    assert.equal(await page.locator('#slide-position').textContent(),'Slide 2 of 4');
    assert((await page.locator('#slide-content').textContent()).includes('not learner acceptance'));
    await page.keyboard.press('ArrowRight');await page.keyboard.press('ArrowRight');
    assert.equal(await page.locator('#next-slide').isDisabled(),true);
    await page.screenshot({path:path.join(qa,'training-presentation-desktop.png')});
    results.screenshots.push('training-presentation-desktop.png');
    await page.keyboard.press('ArrowLeft');assert.equal(await page.locator('#slide-position').textContent(),'Slide 3 of 4');
    await page.keyboard.press('Escape');assert.equal(await page.locator('#presentation').evaluate(e=>e.open),false);assert.equal(await page.evaluate(()=>document.activeElement.id),'present-session');
    pass('Native presentation modal, keyboard/end states, Escape, focus restoration');
    await page.locator('.import-plan summary').click();
    const altered=JSON.parse(JSON.stringify(plan));
    altered.lessons[0].contentSha256='0'.repeat(64);altered.lessons[0].taskLibraryUrl='https://invalid.example/private-course';
    altered.lessons.push({slug:'missing-task-for-qa',title:'Unavailable',contentSha256:'1'.repeat(64),taskLibraryUrl:'https://invalid.example/private-course',article:null,sourceStatus:'complete'});
    altered.exercise={prompt:'Untrusted file exercise',deliverable:'Untrusted',checks:['Untrusted']};
    await page.locator('#import-session').setInputFiles({name:'reopen-test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(altered))});
    await page.getByText('Saved plan reopened using current public lesson metadata.',{exact:false}).waitFor();
    assert((await page.locator('#source-warning').textContent()).includes('Source changed'));
    assert((await page.locator('#source-warning').textContent()).includes('Missing from this library'));
    assert.equal(await page.locator('#exercise-prompt').textContent(),data.paths[0].exercise.prompt);
    assert.equal(await page.locator('a[href="https://invalid.example/private-course"]').count(),0);
    pass('Saved plan re-resolves sources; changed/missing hash warnings; file exercise/URLs ignored');
    const invalid={...plan,privateInstructorAnswers:'not allowed'};
    await page.locator('#import-session').setInputFiles({name:'invalid-test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(invalid))});
    await page.getByText('Plan not imported:',{exact:false}).waitFor();
    assert.equal(await page.locator('#session-audience').inputValue(),'Workshop test group');
    pass('Unknown imported fields fail closed, prior plan preserved');
    await page.emulateMedia({media:'print'});
    assert.equal(await page.locator('.print-session-details').isVisible(),true);
    assert.equal(await page.locator('.session-actions').isVisible(),false);
    await page.screenshot({path:path.join(qa,'training-print-full.png'),fullPage:true});results.screenshots.push('training-print-full.png');
    await page.emulateMedia({media:'screen'});
    pass('Print CSS includes adapted summary and selected lessons only');
    await page.setViewportSize({width:390,height:844});
    await page.goto(preview,{waitUntil:'networkidle'});
    await page.screenshot({path:path.join(qa,'training-mobile-390x844.png')});results.screenshots.push('training-mobile-390x844.png');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
    await page.locator('.path-choice').first().click();
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
    await page.screenshot({path:path.join(qa,'training-mobile-path-full.png'),fullPage:true});results.screenshots.push('training-mobile-path-full.png');
    await page.locator('#present-session').click();
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
    await page.screenshot({path:path.join(qa,'training-presentation-mobile.png')});results.screenshots.push('training-presentation-mobile.png');
    await page.keyboard.press('Escape');
    pass('390px mobile initial/path/modal no horizontal overflow');
    if ((data.materials || []).length) {
      assert.equal(await page.locator('#catalog-materials .material-card').count(),data.materials.length);
      for (const material of data.materials) {
        const card = page.locator(`#catalog-materials [data-material="${material.id}"]`);
        const link = card.locator('a');
        assert.equal(await link.getAttribute('href'),material.url);
        assert.equal(await link.getAttribute('target'),'_blank');
        assert.equal(await link.getAttribute('rel'),'noopener noreferrer');
        assert((await card.textContent()).includes(material.sourceVersion));
        if (material.access === 'protected-entry') assert((await card.textContent()).includes('does not provide paid lessons'));
        if (material.kind === 'recording') assert((await card.textContent()).includes('Nothing is played here'));
      }
      assert.equal(await page.locator('iframe,video,audio').count(),0);
      for (const kind of ['course','article']) {
        await page.locator('#material-kind').selectOption(kind);
        assert.deepEqual(await page.locator('#catalog-materials .material-card').evaluateAll(cards=>cards.map(card=>card.dataset.material)),
          data.materials.filter(material=>material.kind===kind).map(material=>material.id));
      }
      await page.locator('#material-kind').selectOption('all');
      pass('Connected materials resolve only catalog links with access/version labels, no media embeds, and type filtering');
      await page.goto(preview+'?path='+data.paths[0].id,{waitUntil:'networkidle'});
      const pinnedEvent=page.waitForEvent('download');
      await page.locator('#download-session').click();
      const pinnedDownload=await pinnedEvent;
      const pinnedFile=path.join(qa,'materials-pinned-plan.json');await pinnedDownload.saveAs(pinnedFile);
      const pinned=JSON.parse(fs.readFileSync(pinnedFile,'utf8'));
      const expected=data.materials.filter(material=>material.pathIds.includes(data.paths[0].id)).map(material=>({id:material.id,sha256:material.verification.sha256}));
      assert.deepEqual(pinned.materials,expected);
      await page.locator('.import-plan summary').click();
      const oldPlan={...pinned};delete oldPlan.materials;
      await page.locator('#import-session').setInputFiles({name:'legacy-plan.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(oldPlan))});
      await page.getByText('Saved plan reopened using current public lesson metadata.',{exact:false}).waitFor();
      if(expected.length) assert((await page.locator('#source-warning').textContent()).includes('older plan did not pin'));
      pass('Plan download pins material IDs/hashes; earlier v1 plans still reopen with revision limit');
      if(expected.length) {
        const changed=JSON.parse(JSON.stringify(pinned));changed.materials[0].sha256='0'.repeat(64);
        changed.materials.push({id:'missing-material-for-qa',sha256:'1'.repeat(64)});
        await page.locator('#import-session').setInputFiles({name:'changed-materials.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(changed))});
        await page.waitForFunction(()=>document.querySelector('#source-warning').textContent.includes('Material source changed'));
        assert((await page.locator('#source-warning').textContent()).includes('no longer in the current catalog'));
        const injected=JSON.parse(JSON.stringify(pinned));injected.materials[0].url='https://invalid.example/paid-course';
        await page.locator('#import-session').setInputFiles({name:'injected-material.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(injected))});
        await page.getByText('Plan not imported:',{exact:false}).waitFor();
        assert.equal(await page.locator('a[href="https://invalid.example/paid-course"]').count(),0);
        pass('Material changed/missing warnings and file-supplied material URL rejection');
      }
    }
    if ((data.practiceSessions || []).length) {
      const recipe=data.practiceSessions[0];
      await page.goto(preview+'?path='+recipe.pathId,{waitUntil:'networkidle'});
      await page.locator('#practice-choice').selectOption(recipe.id);
      assert.equal(await page.locator('#practice-title').textContent(),recipe.title);
      assert.equal(await page.locator('#practice-steps>li').count(),recipe.steps.length);
      assert.equal(await page.locator('#download-practice').isDisabled(),true);
      await page.locator('#present-practice').click();
      assert.equal(await page.locator('#slide-title').textContent(),recipe.title);
      for (const step of recipe.steps) { await page.keyboard.press('ArrowRight');assert.equal(await page.locator('#slide-title').textContent(),step.title); }
      await page.keyboard.press('ArrowRight');
      assert.equal(await page.locator('#slide-title').textContent(),'Check, save, and reopen');
      assert.equal(await page.locator('#next-slide').isDisabled(),true);
      await page.keyboard.press('Escape');assert.equal(await page.evaluate(()=>document.activeElement.id),'present-practice');
      pass('Complete practice presentation follows every source step through save/reopen checks and restores focus');
      for (const viewport of [{width:1280,height:900},{width:390,height:844}]) {
        await page.setViewportSize(viewport);await page.locator('#present-practice').click();
        const titles=[recipe.title,...recipe.steps.map(step=>step.title),'Check, save, and reopen'];
        for(let index=0;index<titles.length;index++) {
          assert.equal(await page.locator('#slide-title').textContent(),titles[index]);
          assert.equal(await page.locator('#slide-content').getAttribute('tabindex'),'0');
          const fits=await page.evaluate(()=>{
            const dialog=document.querySelector('#presentation').getBoundingClientRect();
            const inView=rect=>rect.top>=dialog.top-1&&rect.bottom<=dialog.bottom+1&&rect.left>=dialog.left-1&&rect.right<=dialog.right+1&&rect.top>=-1&&rect.bottom<=window.innerHeight+1;
            return dialog.top>=-1&&dialog.bottom<=innerHeight+1&&['.presentation-shell>header','.presentation-shell>footer','#exit-presentation','#previous-slide','#next-slide'].every(selector=>inView(document.querySelector(selector).getBoundingClientRect()))&&document.querySelector('#slide-content').scrollWidth<=document.querySelector('#slide-content').clientWidth;
          });
          assert(fits,`Presentation navigation must remain visible at ${viewport.width}px on slide ${index+1}`);
          const scrollable=await page.locator('#slide-content').evaluate(element=>element.scrollHeight>element.clientHeight+2);
          await page.locator('#slide-content').focus();
          if(scrollable) {
            await page.keyboard.press('PageDown');await page.waitForFunction(()=>document.querySelector('#slide-content').scrollTop>0);
            await page.keyboard.press('End');await page.waitForFunction(()=>{const e=document.querySelector('#slide-content');return e.scrollTop+e.clientHeight>=e.scrollHeight-2;});
          }
          assert(await page.locator('#slide-content').evaluate(element=>{const box=element.getBoundingClientRect(),last=element.lastElementChild.getBoundingClientRect();return last.bottom<=box.bottom+1&&last.bottom>box.top;}),`Final instruction must be reachable on slide ${index+1}`);
          assert.equal(await page.locator('#presentation').evaluate(element=>element.scrollTop),0);
          if(index<titles.length-1) await page.keyboard.press('ArrowRight');
        }
        const filename=`practice-last-slide-${viewport.width}x${viewport.height}.png`;
        await page.screenshot({path:path.join(qa,filename),fullPage:false});results.screenshots.push(filename);
        await page.keyboard.press('Home');await page.waitForFunction(()=>document.querySelector('#slide-content').scrollTop===0);
        await page.waitForTimeout(350);
        assert(await page.locator('#slide-content').evaluate(e=>{const box=e.getBoundingClientRect(),title=document.querySelector('#slide-title').getBoundingClientRect();return e.scrollTop===0&&title.top>=box.top&&title.bottom<=box.bottom;}),'Practice Home position must stay at the visible title');
        const topFilename=`practice-last-slide-top-${viewport.width}x${viewport.height}.png`;
        await page.screenshot({path:path.join(qa,topFilename),fullPage:false});results.screenshots.push(topFilename);
        await page.keyboard.press('Escape');
        pass(`All ${titles.length} practice slides at ${viewport.width}x${viewport.height}: visible header/footer/navigation, focusable keyboard scroll, reachable final instruction`);
      }
      const draft={firstAttempt:'Synthetic browser regression first attempt. Not an observed learner outcome.',checkNotes:'Synthetic check: preserve the original; actual exercise evaluation is a separate rehearsal.',revisedOutput:'Synthetic revised output, kept separate from the first attempt.',nextStep:'Test runner: reopen this downloaded fixture and compare exact fields.'};
      for (const [key,id] of Object.entries({firstAttempt:'practice-first-attempt',checkNotes:'practice-check-notes',revisedOutput:'practice-revised-output',nextStep:'practice-next-step'})) await page.locator('#'+id).fill(draft[key]);
      const practiceEvent=page.waitForEvent('download');await page.locator('#download-practice').click();
      const practiceDownload=await practiceEvent;const practiceFile=path.join(qa,'practice-browser-fixture.json');await practiceDownload.saveAs(practiceFile);
      const record=JSON.parse(fs.readFileSync(practiceFile,'utf8'));
      assert.equal(record.sessionId,recipe.id);assert.equal(record.sessionVersion,recipe.sourceVersion);assert.equal(record.recipeSha256,recipe.contentSha256);
      for(const key of Object.keys(draft)) assert.equal(record[key],draft[key]);
      assert.deepEqual(record.materials,recipe.materialIds.map(id=>({id,sha256:data.materials.find(material=>material.id===id).verification.sha256})));
      pass('Practice requires first/check/next fields; actual download preserves all four separate fields and recipe/source hashes');
      await page.locator('.import-practice summary').click();
      await page.locator('#practice-first-attempt').fill('Unsaved alteration for reopen test');
      const overwriteDialog=page.waitForEvent('dialog');
      page.once('dialog',dialog=>dialog.accept());
      await page.locator('#import-practice').setInputFiles(practiceFile);
      assert.equal((await overwriteDialog).type(),'confirm');
      await page.getByText('Practice record reopened using the current library recipe',{exact:false}).waitFor();
      assert.equal(await page.locator('#practice-first-attempt').inputValue(),draft.firstAttempt);
      assert.equal(await page.locator('#practice-check-notes').inputValue(),draft.checkNotes);
      assert.equal(await page.locator('#practice-revised-output').inputValue(),draft.revisedOutput);
      assert.equal(await page.locator('#practice-next-step').inputValue(),draft.nextStep);
      pass('Practice record reopens exact first attempt, check notes, revision, and owned next step');
      const changedRecord={...record,sessionVersion:'Earlier reviewed recipe version for regression',recipeSha256:'0'.repeat(64),materials:[...record.materials.map((material,index)=>index===0?{...material,sha256:'0'.repeat(64)}:material),{id:'missing-practice-material-for-qa',sha256:'1'.repeat(64)}]};
      page.once('dialog',dialog=>dialog.accept());
      await page.locator('#import-practice').setInputFiles({name:'old-recipe.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(changedRecord))});
      await page.waitForFunction(()=>document.querySelector('#practice-source-warning').textContent.includes('practice recipe changed'));
      assert((await page.locator('#practice-source-warning').textContent()).includes('Material source changed'));
      assert((await page.locator('#practice-source-warning').textContent()).includes('no longer in the current catalog'));
      assert.equal(await page.locator('#practice-steps>li').first().locator('p').textContent(),recipe.steps[0].instruction);
      const oldRecordEvent=page.waitForEvent('download');await page.locator('#download-practice').click();
      const oldRecordDownload=await oldRecordEvent;const oldRecordFile=path.join(qa,'practice-original-provenance.json');await oldRecordDownload.saveAs(oldRecordFile);
      const reexported=JSON.parse(fs.readFileSync(oldRecordFile,'utf8'));
      assert.equal(reexported.sessionVersion,changedRecord.sessionVersion);assert.equal(reexported.recipeSha256,changedRecord.recipeSha256);assert.deepEqual(reexported.materials,changedRecord.materials);
      for(const key of Object.keys(draft)) assert.equal(reexported[key],draft[key]);
      await page.goto(preview+'?path='+recipe.pathId,{waitUntil:'networkidle'});
      await page.locator('#import-practice').setInputFiles(oldRecordFile);
      await page.getByText('Practice record reopened using the current library recipe',{exact:false}).waitFor();
      const originalWarnings=await page.locator('#practice-source-warning').textContent();
      assert(originalWarnings.includes('practice recipe changed'));assert(originalWarnings.includes('Material source changed'));assert(originalWarnings.includes('no longer in the current catalog'));
      pass('Imported original recipe/material provenance survives download and fresh-page reopen with changed/missing warnings intact');
      const unsaved={firstAttempt:'Different unsaved first attempt',checkNotes:'Different unsaved check notes',revisedOutput:'Different unsaved revision',nextStep:'Different unsaved next step'};
      const recordFields={firstAttempt:'practice-first-attempt',checkNotes:'practice-check-notes',revisedOutput:'practice-revised-output',nextStep:'practice-next-step'};
      for(const [key,id] of Object.entries(recordFields)) await page.locator('#'+id).fill(unsaved[key]);
      const beforeCancelURL=page.url();const beforeCancelRecipe=await page.locator('#practice-choice').inputValue();
      const cancelDialog=page.waitForEvent('dialog');page.once('dialog',dialog=>dialog.dismiss());
      await page.locator('#import-practice').setInputFiles(practiceFile);
      assert.equal((await cancelDialog).type(),'confirm');
      await page.getByText('Practice import canceled.',{exact:false}).waitFor();
      for(const [key,id] of Object.entries(recordFields)) assert.equal(await page.locator('#'+id).inputValue(),unsaved[key]);
      assert.equal(page.url(),beforeCancelURL);assert.equal(await page.locator('#practice-choice').inputValue(),beforeCancelRecipe);assert.equal(await page.locator('#practice-source-warning').textContent(),originalWarnings);
      const cancelExportEvent=page.waitForEvent('download');await page.locator('#download-practice').click();
      const cancelExport=await cancelExportEvent;const cancelFile=path.join(qa,'practice-canceled-import-preserved.json');await cancelExport.saveAs(cancelFile);
      const cancelRecord=JSON.parse(fs.readFileSync(cancelFile,'utf8'));assert.equal(cancelRecord.recipeSha256,changedRecord.recipeSha256);assert.deepEqual(cancelRecord.materials,changedRecord.materials);
      for(const key of Object.keys(unsaved)) assert.equal(cancelRecord[key],unsaved[key]);
      pass('Canceled overwrite preserves all four unsaved fields, selected path/session, warnings and original exported provenance');
      const withoutMaterialRefs={...record,materials:[]};page.once('dialog',dialog=>dialog.accept());
      await page.locator('#import-practice').setInputFiles({name:'old-record-without-material.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(withoutMaterialRefs))});
      await page.waitForFunction(()=>document.querySelector('#practice-source-warning').textContent.includes('New material'));
      const newMaterialEvent=page.waitForEvent('download');await page.locator('#download-practice').click();
      const newMaterialDownload=await newMaterialEvent;const newMaterialFile=path.join(qa,'practice-new-material-provenance.json');await newMaterialDownload.saveAs(newMaterialFile);
      assert.deepEqual(JSON.parse(fs.readFileSync(newMaterialFile,'utf8')).materials,[]);
      await page.goto(preview+'?path='+recipe.pathId,{waitUntil:'networkidle'});await page.locator('#import-practice').setInputFiles(newMaterialFile);
      await page.waitForFunction(()=>document.querySelector('#practice-source-warning').textContent.includes('New material'));
      pass('Unreviewed newly connected material is not silently repinned on re-export and warns again after fresh reopen');
      const badRecord={...record,instruction:'Do not use the current steps',url:'https://invalid.example/private'};
      await page.locator('#import-practice').setInputFiles({name:'unsafe-recipe.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(badRecord))});
      await page.getByText('Practice not imported:',{exact:false}).waitFor();
      assert.equal(await page.locator('#practice-first-attempt').inputValue(),draft.firstAttempt);
      assert.equal(await page.locator('a[href="https://invalid.example/private"]').count(),0);
      pass('Practice re-resolves changed recipe/materials and rejects file-supplied prompts/URLs without losing work');
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
      await page.locator('#practice-title').scrollIntoViewIfNeeded();
      await page.screenshot({path:path.join(qa,'practice-mobile-390x844.png')});results.screenshots.push('practice-mobile-390x844.png');
      await page.setViewportSize({width:1280,height:900});
      await page.locator('#practice-title').scrollIntoViewIfNeeded();
      await page.screenshot({path:path.join(qa,'practice-desktop-1280x900.png')});results.screenshots.push('practice-desktop-1280x900.png');
      pass('Connected practice steps and record fields fit 390px without horizontal overflow');
    }
    for (const width of [1280,390]) {
      await page.setViewportSize({width,height:900});
      await page.goto(preview+'?path=operations',{waitUntil:'networkidle'});
      await page.locator('#present-session').click();
      while (await page.locator('#next-slide').isEnabled()) await page.locator('#next-slide').click();
      await page.locator('#slide-content').focus();
      for (let repeat=0;repeat<3;repeat++) {
        await page.keyboard.press('PageDown');
        const down=await page.locator('#slide-content').evaluate(e=>e.scrollTop);
        assert(down>0,'PageDown must move the long exercise');
        await page.keyboard.press('PageUp');
        assert((await page.locator('#slide-content').evaluate(e=>e.scrollTop))<down,'PageUp must move back');
        await page.keyboard.press('PageDown');
        await page.keyboard.press('End');
        await page.waitForFunction(()=>{const e=document.querySelector('#slide-content');return e.scrollTop+e.clientHeight>=e.scrollHeight-2;});
        await page.keyboard.press('Home');
        await page.waitForFunction(()=>document.querySelector('#slide-content').scrollTop===0);
        await page.waitForTimeout(350);
        assert(await page.locator('#slide-content').evaluate(e=>{const box=e.getBoundingClientRect(),title=document.querySelector('#slide-title').getBoundingClientRect();return e.scrollTop===0&&title.top>=box.top&&title.bottom<=box.bottom;}),'Operations Home position must stay at the visible title');
        assert.equal(await page.evaluate(()=>document.activeElement.id),'slide-content');
      }
      await page.keyboard.press('Escape');
    }
    pass('Operations final exercise: PageDown/PageUp move; three PageDown/End/Home cycles settle at visible title with text focus at desktop and mobile widths');
    assert.equal(results.outboundRequests.length,0);assert.equal(results.errors.length,0);
    pass('No external requests and no browser page errors');
    await context.close();
  } finally { await browser.close(); }
}
main().then(()=>{results.result='PASS';results.outputDirectory=qa;fs.writeFileSync(path.join(qa,'browser-review.json'),JSON.stringify(results,null,2)+'\n');console.log(JSON.stringify(results,null,2));}).catch(error=>{results.result='FAIL';results.failure=error.stack;fs.writeFileSync(path.join(qa,'browser-review.json'),JSON.stringify(results,null,2)+'\n');console.error(error);process.exitCode=1;});
