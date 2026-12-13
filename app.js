
(function(){
'use strict';

/* ============================================================
   DATA — injected by the build script. Do not edit by hand.
   ============================================================ */
const DATA = window.__TASK_DATA;
/* ============================================================
   Tiny DOM + format helpers
   ============================================================ */
const root = document.getElementById('btl-app');
const el = function(sel){ return root.querySelector(sel); };
const ESC = {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return ESC[c]; }); }
function fmt(n){ return Number(n || 0).toLocaleString('en-US'); }
function debounce(fn, ms){ let t; return function(){ clearTimeout(t); const a = arguments; t = setTimeout(function(){ fn.apply(null, a); }, ms); }; }
const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const STATUS = {
  'complete':   { label: 'Reported complete' },
  'needs-work': { label: 'Needs work' },
  'gap':        { label: 'Gap' }
};

/* ============================================================
   Markdown renderer — purpose-built for skill.md files:
   frontmatter, headings, tables, lists + checkboxes, fenced
   code, blockquotes, links. All input is HTML-escaped first.
   ============================================================ */
function inline(md){
  let s = esc(md);
  s = s.replace(/`([^`]+)`/g, function(m, c){ return '<code>' + c + '</code>'; });
  s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s[^)]*)?\)/g, function(m, a, u){
    return '<a href="' + u + '" target="_blank" rel="noopener">' + (a || u) + '</a>'; });
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s[^)]*)?\)/g, function(m, a, u){
    return '<a href="' + u + '" target="_blank" rel="noopener">' + a + '</a>'; });
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[\s(>])\*([^*\n]+)\*/g, '$1<em>$2</em>');
  s = s.replace(/(^|[\s(>])_([^_\n]+)_(?=[\s).,;:!?]|$)/g, '$1<em>$2</em>');
  s = s.replace(/(^|[\s(>])(https?:\/\/[^\s<)]+)/g, function(m, pre, u){
    return pre + '<a href="' + u + '" target="_blank" rel="noopener">' + u + '</a>'; });
  return s;
}
function splitRow(l){
  let s = l.trim();
  if (s.charAt(0) === '|') s = s.slice(1);
  if (s.charAt(s.length - 1) === '|') s = s.slice(0, -1);
  return s.split('|').map(function(c){ return c.trim(); });
}
function liHtml(txt){
  const cb = txt.match(/^\[([ xX])\]\s*(.*)$/);
  if (cb){
    const on = cb[1] !== ' ';
    return '<li class="task"><span class="cb' + (on ? ' on' : '') + '">' + (on ? '✓' : '') + '</span><span>' + inline(cb[2]) + '</span></li>';
  }
  return '<li>' + inline(txt) + '</li>';
}
function buildList(items, ordered){
  if (!items.length) return '';
  const base = Math.min.apply(null, items.map(function(x){ return x.ind; }));
  const tops = [];
  items.forEach(function(it){
    if (it.ind <= base + 1 || !tops.length) tops.push({ txt: it.txt, kids: [] });
    else tops[tops.length - 1].kids.push(it.txt);
  });
  const tag = ordered ? 'ol' : 'ul';
  return '<' + tag + '>' + tops.map(function(t){
    let li = liHtml(t.txt);
    if (t.kids.length) li = li.replace(/<\/li>$/, '<ul>' + t.kids.map(liHtml).join('') + '</ul></li>');
    return li;
  }).join('') + '</' + tag + '>';
}
function isFactoryMarker(line){
  return /^\s*<!-- factory-layer:(?:start|end) -->\s*$/.test(line);
}
function renderMD(src){
  const out = [];
  const lines = String(src == null ? '' : src).replace(/\r\n?/g, '\n').split('\n');
  let i = 0;
  /* --- frontmatter → labeled meta block --- */
  if (lines[0] === '---'){
    let j = 1;
    while (j < lines.length && lines[j] !== '---') j++;
    if (j < lines.length){
      const rows = [];
      for (let k = 1; k < j; k++){
        const m = lines[k].match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
        if (m) rows.push('<div class="fm-row"><span class="fm-k">' + esc(m[1]) + '</span><span class="fm-v">' + inline(m[2].replace(/^["']|["']$/g, '')) + '</span></div>');
        else if (lines[k].trim()) rows.push('<div class="fm-row"><span class="fm-k"></span><span class="fm-v">' + inline(lines[k].trim()) + '</span></div>');
      }
      if (rows.length) out.push('<details class="btl-fm"><summary class="fm-t">Source fields for this guide</summary>' + rows.join('') + '</details>');
      i = j + 1;
    }
  }
  while (i < lines.length){
    const L = lines[i];
    if (!L.trim()){ i++; continue; }
    /* fenced code */
    let m = L.match(/^\s*```/);
    if (m){
      const buf = []; i++;
      while (i < lines.length && !/^\s*```/.test(lines[i])){ buf.push(lines[i]); i++; }
      i++;
      out.push('<pre><code>' + esc(buf.join('\n')) + '</code></pre>');
      continue;
    }
    /* Build delimiters are source bookkeeping, not reader instructions. */
    if (isFactoryMarker(L)){ i++; continue; }
    /* heading */
    m = L.match(/^(#{1,6})\s+(.*)$/);
    if (m){
      const lv = m[1].length;
      out.push('<h' + lv + '>' + inline(m[2].replace(/\s#+\s*$/, '')) + '</h' + lv + '>');
      i++; continue;
    }
    /* hr */
    if (/^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/.test(L)){ out.push('<hr>'); i++; continue; }
    /* blockquote */
    if (/^\s*>/.test(L)){
      const buf = [];
      while (i < lines.length && /^\s*>/.test(lines[i])){ buf.push(lines[i].replace(/^\s*>\s?/, '')); i++; }
      out.push('<blockquote>' + renderMD(buf.join('\n')) + '</blockquote>');
      continue;
    }
    /* table */
    const sep = lines[i + 1] || '';
    if (L.indexOf('|') !== -1 && /-/.test(sep) && /^\s*\|?[\s:|-]+\|?\s*$/.test(sep)){
      const head = splitRow(L); i += 2;
      const body = [];
      while (i < lines.length && lines[i].indexOf('|') !== -1 && lines[i].trim()){ body.push(splitRow(lines[i])); i++; }
      out.push('<div class="btl-tbl"><table><thead><tr>' +
        head.map(function(c){ return '<th>' + inline(c) + '</th>'; }).join('') +
        '</tr></thead><tbody>' +
        body.map(function(r){ return '<tr>' + r.map(function(c){ return '<td>' + inline(c) + '</td>'; }).join('') + '</tr>'; }).join('') +
        '</tbody></table></div>');
      continue;
    }
    /* list */
    m = L.match(/^(\s*)([-*+]|\d+[.)])\s+/);
    if (m){
      const ordered = /\d/.test(m[2]);
      const items = [];
      const re = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;
      while (i < lines.length){
        const mm = lines[i].match(re);
        if (mm){ items.push({ ind: mm[1].length, txt: mm[3] }); i++; }
        else if (lines[i].trim() && !isFactoryMarker(lines[i]) && /^\s{2,}/.test(lines[i]) && items.length){ items[items.length - 1].txt += ' ' + lines[i].trim(); i++; }
        else break;
      }
      out.push(buildList(items, ordered));
      continue;
    }
    /* paragraph */
    const buf = [L]; i++;
    while (i < lines.length && lines[i].trim() && !isFactoryMarker(lines[i]) &&
           !/^(#{1,6}\s|\s*```|\s*>|\s*(?:[-*+]|\d+[.)])\s|\s*(?:-{3,}|\*{3,}|_{3,})\s*$)/.test(lines[i]) &&
           !(lines[i].indexOf('|') !== -1 && /^\s*\|?[\s:|-]+\|?\s*$/.test(lines[i + 1] || '') && /-/.test(lines[i + 1] || ''))){
      buf.push(lines[i]); i++;
    }
    out.push('<p>' + inline(buf.join(' ')) + '</p>');
  }
  return out.join('\n');
}
/* ============================================================
   Boot guard — graceful pre-injection preview
   ============================================================ */
if (!DATA || !DATA.categories || !DATA.categories.length){
  const note = el('#btl-noinject');
  if (note) note.hidden = false;
  return;
}

/* ============================================================
   Enrich data once: ids, lowercase haystacks, provenance flags
   ============================================================ */
const byId = Object.create(null);
const bySlug = Object.create(null);
const byArticle = Object.create(null);
const hubByArticle = Object.create(null);
function normalizeArticleUrl(url){
  try {
    const u = new URL(String(url || '').trim());
    let host = u.hostname.toLowerCase().replace(/^www\./, '');
    if (u.port && !((u.protocol === 'http:' && u.port === '80') ||
                    (u.protocol === 'https:' && u.port === '443'))) host += ':' + u.port;
    let path = (u.pathname || '/').replace(/\/{2,}/g, '/');
    if (path !== '/') path = path.replace(/\/+$/, '');
    return host + path;
  } catch(e) { return ''; }
}
(DATA.articleHubs || []).forEach(function(hub){
  const key = normalizeArticleUrl(hub.url);
  if (key) hubByArticle[key] = hub;
});
DATA.categories.forEach(function(c, ci){
  c._ci = ci;
  c.tasks.forEach(function(t, ti){
    t._id = ci + '-' + ti;
    t._cat = c;
    const content = t.content || '';
    t._hay = ((t.title || '') + ' ' + (t.desc || '') + ' ' + (t.slug || '') + ' ' + content).toLowerCase();
    t._qa = /definition of done/i.test(content);
    t._exampleCount = null;
    t._exampleStatus = 'unknown';
    t._vis = true;
    byId[t._id] = t;
    if (t.slug) bySlug[t.slug] = t;
    const articleKey = normalizeArticleUrl(t.article);
    if (articleKey){
      t._articleKey = articleKey;
      t._hub = hubByArticle[articleKey] || null;
      if (t._hub && t._hub.taskMetaCounts &&
          Object.prototype.hasOwnProperty.call(t._hub.taskMetaCounts, t.slug)){
        t._exampleCount = Number(t._hub.taskMetaCounts[t.slug]);
        t._exampleStatus = t._hub.metaCountStatus || 'unknown';
      }
      if (!byArticle[articleKey]) byArticle[articleKey] = [];
      byArticle[articleKey].push(t);
    }
  });
});

/* ============================================================
   Hero, footer, stats, health bar
   ============================================================ */
const dl = el('#btl-dl');
if (DATA.bundleUrl){
  dl.href = DATA.bundleUrl;
  dl.textContent = '⬇ All ' + (DATA.stats.total || 0) + ' guides + first steps (.zip)';
  var readyLink = document.createElement('a');
  readyLink.href = 'TaskLibrary-Skills-ready.zip';
  readyLink.className = 'btl-btn';
  readyLink.textContent = 'Reported complete (' + (DATA.stats.complete || 0) + ') + first steps ⬇';
  el('#btl-download-options').appendChild(readyLink);
} else { dl.hidden = true; }
const metaBtn = el('#btl-meta');
if (DATA.metaArticleUrl){ metaBtn.href = DATA.metaArticleUrl; metaBtn.hidden = false; }
el('#btl-updated').textContent = DATA.updated || '—';
const footMeta = el('#btl-foot-meta');
if (DATA.metaArticleUrl){
  footMeta.href = DATA.metaArticleUrl;
  footMeta.hidden = false;
  el('#btl-foot-sep').hidden = false;
}

const S = DATA.stats || {};
const reviewedStatsValid = Number.isInteger(S.reviewedInstructions) && S.reviewedInstructions >= 0 &&
  Number.isInteger(S.total) && S.total >= S.reviewedInstructions;
el('#btl-reviewed-count').textContent = reviewedStatsValid ? fmt(S.reviewedInstructions) : '—';
el('#btl-reviewed-total').textContent = reviewedStatsValid ? fmt(S.total) : '—';
function countUp(node, val){
  if (reduced || !val){ node.textContent = fmt(val); return; }
  const t0 = performance.now(), dur = 950;
  (function tick(now){
    const p = Math.min(1, (now - t0) / dur);
    const e = 1 - Math.pow(1 - p, 3);
    node.textContent = fmt(Math.round(val * e));
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
}
const cards = [
  { k:'total',              label:'Total tasks',         cls:'c-total', icon:'🗂️' },
  { k:'complete',           label:'Reported complete',            cls:'c-ok',    icon:'✅', chip:'complete' },
  { k:'needsWork',          label:'Needs work',          cls:'c-warn',  icon:'🛠️', chip:'needs-work' },
  { k:'gaps',               label:'Gaps',                cls:'c-bad',   icon:'⛳', chip:'gap' },
  { k:'owners',             label:'Owners recorded',              cls:'c-art',   icon:'👤' },
  { k:'categories',         label:'Categories',          cls:'c-cat',   icon:'🧭' }
];
el('#btl-statgrid').innerHTML = cards.map(function(c){
  return '<div class="btl-stat ' + c.cls + '"' + (c.chip ? ' data-statchip="' + c.chip + '" role="button" tabindex="0" style="cursor:pointer"' : '') + '><span class="ic">' + c.icon + '</span><div class="n" data-stat="' + c.k + '">0</div><div class="l">' + c.label + '</div></div>';
}).join('');
el('#btl-statgrid').addEventListener('click', function(e){
  const tile = e.target.closest('[data-statchip]');
  if (!tile) return;
  state.status = state.status === tile.getAttribute('data-statchip') ? 'all' : tile.getAttribute('data-statchip');
  syncChips(); applyFilters();
  const chips = el('#btl-chips'); if (chips) chips.scrollIntoView({behavior:'smooth', block:'center'});
});
cards.forEach(function(c){ countUp(el('[data-stat="' + c.k + '"]'), S[c.k] || 0); });

(function health(){
  const total = S.total || 1;
  const ok = S.complete || 0, warn = S.needsWork || 0, bad = S.gaps || 0;
  const pc = function(n){ return Math.max(n > 0 ? 1.5 : 0, n / total * 100); };
  el('#btl-health-bar').innerHTML =
    '<span class="hb-ok" style="width:' + pc(ok) + '%" title="Reported complete: ' + ok + '"></span>' +
    '<span class="hb-warn" style="width:' + pc(warn) + '%" title="WIP: ' + warn + '"></span>' +
    '<span class="hb-bad" style="width:' + pc(bad) + '%" title="Gaps: ' + bad + '"></span>';
  el('#btl-health-pct').textContent = Math.round(ok / total * 100) + '% reported complete';
  el('#btl-health-legend').innerHTML =
    '<span><span class="d d-ok"></span><b>' + fmt(ok) + '</b> reported complete</span>' +
    '<span><span class="d d-warn"></span><b>' + fmt(warn) + '</b> needs work</span>' +
    '<span><span class="d d-bad"></span><b>' + fmt(bad) + '</b> gaps</span>';
  const verification = DATA.verificationSummary || {};
  if (verification.proofSummary) {
    const gates = verification.gateCounts || {};
    el('#btl-health-legend').insertAdjacentHTML('afterend',
      '<section aria-label="Dated delivery proof and current verification"><p><strong>' + fmt(verification.fullyVerifiedTasks) +
      ' tasks pass every current standard gate.</strong> Current recipe acceptance: ' + fmt((gates.acceptedExecution || {}).pass) +
      ' tasks. A beginner used the guide without help: ' + fmt((gates.setupSuccess || {}).pass) + ' tasks.</p>' +
      proofSummaryHTML(verification.proofSummary) + '</section>');
  }
})();

(function factoryUI(){
  const F = DATA.factory || {};
  const phases = F.phases || [];
  const host = el('#btl-phases');
  if (host){
    const counts = {};
    DATA.categories.forEach(function(c){
      c.tasks.forEach(function(t){
        const p = t.phase || '—';
        counts[p] = (counts[p] || 0) + 1;
      });
    });
    host.innerHTML = phases.map(function(p){
      return '<button type="button" class="btl-phase" data-phase="' + esc(p.id) + '" style="--pc:' + esc(p.color || '#4f8cff') + '" aria-pressed="false">' +
        '<div class="pn">' + esc(p.label) + '</div>' +
        '<div class="pb">' + esc(p.blurb) + '</div>' +
        '<div class="pc">' + fmt(counts[p.id] || 0) + ' tasks</div></button>';
    }).join('');
  }
  const rt = el('#btl-routing');
  if (rt && F.doctrine){
    rt.innerHTML = '<strong>Single-engine path.</strong> ' + esc(F.doctrine) +
      (F.scoring ? ' <strong>Scoring:</strong> ' + esc(F.scoring) : '');
  }
  const lanes = el('#btl-lanes');
  if (lanes && F.lanes){
    lanes.innerHTML = Object.keys(F.lanes).map(function(k){
      return '<div class="btl-lane"><div class="lk">' + esc(k) + '</div><div class="lv">' + esc(F.lanes[k]) + '</div></div>';
    }).join('');
  }
})();

/* ============================================================
   Status chips
   ============================================================ */
const CHIPS = [
  { key:'all',        label:'All',        cls:'' },
  { key:'reviewed',   label:'Steps reviewed', cls:'ch-ok' },
  { key:'complete',   label:'Reported complete',   cls:'ch-ok' },
  { key:'needs-work', label:'Needs work', cls:'ch-warn' },
  { key:'gap',        label:'Gaps',       cls:'ch-bad' },
  { key:'vol5',       label:'★5 only',    cls:'ch-vol' },
  { key:'vol4',       label:'★4+',        cls:'ch-vol' }
];
el('#btl-chips').innerHTML = CHIPS.map(function(c){
  return '<button type="button" class="btl-chip ' + c.cls + '" data-chip="' + c.key + '" aria-pressed="' + (c.key === 'all') + '">' +
    '<span class="cd"></span>' + c.label + '<span class="cn" data-chipcount="' + c.key + '">0</span></button>';
}).join('');

/* ============================================================
   Category sections (rows render lazily on first expand)
   ============================================================ */
function volBar(n){
  n = Math.max(1, Math.min(5, Number(n) || 1));
  let html = '<span class="btl-vol" data-n="' + n + '" title="Importance ' + n + '/5 — max of estimated recurrence, ads/revenue, and gating; not observed run frequency">';
  for (let i = 1; i <= 5; i++) html += '<i' + (i <= n ? ' class="on"' : '') + '></i>';
  html += '<span class="btl-vol-n">' + n + '</span></span>';
  return html;
}
function articleLink(t){
  if (!t.article) return '';
  const orbitData = t._hub || t;
  const ready = t.articleState === 'ready';
  const kindLabels = {'task-recipe':'Task recipe', 'topic-hub':'Topic guide',
    'entity-hub':'Entity guide', 'reference':'Reference', 'supporting':'Supporting article'};
  const kindLabel = kindLabels[t.articleKind];
  const label = kindLabel ? kindLabel + (ready ? ' ↗' : ' in progress ↗') :
    (ready ? 'Article guide ↗' : 'Article in progress ↗');
  const title = ready ? 'All mapped tasks carry contributor complete labels and no reviewed semantic hold is active; this alone does not certify the article' :
    (t.articleStateReason || 'Article has incomplete mapped work or an active semantic-certification hold');
  let orbit = '';
  if (orbitData.metaCountStatus === 'verified' || orbitData.metaCountStatus === 'partial'){
    const count = Number(orbitData.metaArticleCount || 0);
    const plus = orbitData.metaCountStatus === 'partial' ? '+' : '';
    orbit = '<span class="btl-orbit" title="' + esc((orbitData.metaOrbitTier || '') +
      ' orbit strength; article-volume audit as of ' + (orbitData.metaOrbitAudited || 'unknown date') +
      '; not execution frequency, quality, traffic, freshness, or accuracy') + '">' +
      fmt(count) + plus + ' verified meta-' + (count === 1 ? 'article' : 'articles') +
      (orbitData.metaOrbitAudited ? ' · ' + esc(orbitData.metaOrbitAudited) : '') + '</span>';
  } else {
    orbit = '<span class="btl-orbit is-unknown" title="No source-backed orbit audit is recorded; unknown is not zero">Meta count unknown</span>';
  }
  return '<a class="btl-art" href="' + esc(t.article) + '" target="_blank" rel="noopener" title="' + esc(title) + '">' + label + '</a>' + orbit;
}
function proofSummaryHTML(p){
  if (!p) return '';
  const count = function(n, one, many){ return fmt(n) + ' ' + (n === 1 ? one : many); };
  return '<p class="btl-chain"><strong>' +
    count(p.recordedAcceptedOutputCount, 'recorded job has an accepted result.', 'recorded jobs have accepted results.') + '</strong> ' +
    count(p.historicalVerifiedOutputCount, 'older delivery has a checked output.', 'older deliveries have checked outputs.') + ' ' +
    count(p.historicalAcceptedOutputCount, 'was', 'were') + ' accepted for the scope described below. ' +
    count(p.historicalIdentityOutputOnlyCount, 'has', 'have') + ' identity/output proof without recorded acceptance. ' +
    'Handoff for accepted older deliveries: ' + fmt(p.historicalAcceptedHandoffPassCount) + ' pass, ' +
    fmt(p.historicalAcceptedHandoffHoldCount) + ' held, ' + fmt(p.historicalAcceptedHandoffUnresolvedCount) +
    ' unresolved. Counts describe dated output scope; current recipe and novice checks remain separate. Installation and scheduling are not certified.</p>';
}
function acceptedOutputHTML(t, detail){
  const p = t.proofSummary;
  if (!p || !p.recordedAcceptedOutputCount) return '';
  let html = '<span class="btl-orbit" title="Completed recorded runs with an independent all-pass review for the named output scope. This dated proof does not certify today’s recipe.">' +
    fmt(p.recordedAcceptedOutputCount) + ' recorded ' + (p.recordedAcceptedOutputCount === 1 ? 'job has an accepted result' : 'jobs have accepted results') + '</span>';
  if (detail) {
    const current = ((t.standardVerification || {}).gates || {}).acceptedExecution;
    html += '<p class="btl-chain">Dated acceptance covers only the criteria recorded below. An instruction change, stale observation or later unsuccessful run can block current recipe acceptance while an earlier accepted output remains recorded.' +
      (current ? ' <strong>Current recipe acceptance: ' + esc(current.state) + '</strong> — ' + esc(current.reason) : ' Current recipe acceptance: unknown.') + '</p><ul>';
    html += p.acceptedRecordedOutputs.map(function(r){
      return '<li><strong>Accepted ' + esc(r.reviewedAt) + '</strong> · <code>' + esc(r.executionId) + '</code><br>' +
        esc(r.result) + '<br>Scope: named criteria; handoff: ' + esc(r.nextHandoff) +
        '<details><summary>Exact recipe and instruction identities</summary><small style="overflow-wrap:anywhere">Recipe: ' + esc(r.canonicalURL) + ' · ' + esc(r.representation) + ' · <code>' + esc(r.recipeSourceSha256) +
        '</code>; instruction: <code>' + esc(r.instructionSourceSha256) + '</code></small></details><ul>' +
        Object.keys(r.criteria).map(function(k){ const c=r.criteria[k]; return '<li><strong>' + esc(k) + ': ' + esc(c.state) + '</strong> — ' +
          'Expected: ' + esc(c.expectedResult) + ' Observed: ' + esc(c.observedResult) +
          (c.sourceUrl ? ' <a href="' + esc(c.sourceUrl) + '" target="_blank" rel="noopener">Source requirement ↗</a>' : '') +
          (c.evidenceUrls || []).map(function(url, i){return ' <a href="' + esc(url) + '" target="_blank" rel="noopener">Evidence ' + (i + 1) + ' ↗</a>';}).join('') +
          (c.privateEvidenceRecorded || c.sourcePrivateEvidenceRecorded ? ' · Private proof retained' : '') + '</li>'; }).join('') + '</ul></li>';
    }).join('') + '</ul>';
  }
  return html;
}
function historicalEvidenceHTML(t, detail){
  const h = t.historicalDeliveryEvidence;
  if (!h || !h.candidateCount) return '';
  let html = '<span class="btl-orbit" title="Older work checked against source records and outputs. Separate from recipe verification and recorded execution counts.">' +
    fmt(h.count) + ' checked historical ' + (h.count === 1 ? 'delivery' : 'deliveries') + '</span>';
  if (detail) {
    html += proofSummaryHTML(t.proofSummary);
    html += '<p class="btl-chain">This proof shows what was delivered before the run record was complete. It does not prove that today’s guide was followed or that a new user can complete setup. One delivery can support more than one task.</p><ul>';
    html += h.records.map(function(r){
      return '<li>' + esc(r.outcome) + '<br><small>Recipe used: ' + esc(r.recipeRevision.state) +
        ' · Checked ' + esc(r.observedAt) + '</small><ul>' +
        ['identity', 'output', 'acceptance', 'handoff'].map(function(k){
          return '<li><strong>' + esc(k.charAt(0).toUpperCase() + k.slice(1)) + ': ' + esc(r.review[k].state) + '</strong> — ' + esc(r.review[k].notes) + '</li>';
        }).join('') + '</ul>' +
        r.evidenceUrls.map(function(url, i){ return ' <a href="' + esc(url) + '" target="_blank" rel="noopener">Output ' + (i + 1) + ' ↗</a>'; }).join('') +
        (r.privateEvidenceRecorded ? ' · Private source evidence retained' : '') + '</li>';
    }).join('') + '</ul>';
  }
  return html;
}
function executionHistoryHTML(t, detail){
  const h = t.executionHistory;
  if (!h || h.status === 'unknown') {
    return '<span class="btl-orbit is-unknown" title="No fully specified run records exist for this task. Older delivery evidence, when present, is shown separately.">Run frequency unknown</span>' + historicalEvidenceHTML(t, detail);
  }
  let html = '<span class="btl-orbit" title="Distinct recorded execution IDs. Partial history, separate from published meta-article volume.">' +
    fmt(h.completedRuns) + ' recorded completed ' + (h.completedRuns === 1 ? 'run' : 'runs') + '</span>';
  if (detail) {
    html += '<p class="btl-chain">Recorded in the last 30 days: ' + fmt(h.completedLast30Days) +
      ' completed; ' + fmt(h.partialRuns || 0) + ' ended partial and ' + fmt(h.failedRuns) + ' failed in the recorded history. These are lower bounds from recorded work, not total task frequency.</p>';
    const ids = h.executionIds || [];
    const runs = ((DATA.executionHistory || {}).executions || []).filter(function(r){ return ids.indexOf(r.executionId) !== -1; });
    html += '<ul>' + runs.map(function(r){
      const meta = r.metaArticle || {};
      return '<li><code>' + esc(r.executionId) + '</code> · ' + esc(r.status) +
        ' · ' + esc(r.finishedAt || r.startedAt) + '<br>' + esc(r.result) +
        (meta.status === 'published' ? ' <a href="' + esc(meta.url) + '" target="_blank" rel="noopener">Read the run’s meta article ↗</a>' : ' · Meta article ' + esc(meta.status || 'unknown')) +
        (r.evidenceUrls || []).map(function(url, i){ return ' <a href="' + esc(url) + '" target="_blank" rel="noopener">Evidence ' + (i + 1) + ' ↗</a>'; }).join('') +
        (r.privateEvidenceRecorded ? ' · Private evidence retained' : '') + '</li>';
    }).join('') + '</ul>';
  }
  return html + acceptedOutputHTML(t, detail) + historicalEvidenceHTML(t, detail);
}
function rowHTML(t){
  const st = STATUS[t.status] || STATUS.gap;
  let badges = '<span class="btl-tag tag-sop" title="Step-by-step SOP included">SOP</span>';
  if (t.instructionReview) badges += '<span class="btl-tag tag-sop" title="' + esc(t.instructionReview.scope) + '">Steps reviewed ' + esc(t.instructionReview.reviewed_at) + '</span>';
  if (t._qa) badges += '<span class="btl-tag tag-qa" title="Has a Definition of Done QA gate">QA</span>';
  if (t._exampleCount == null){
    badges += '<span class="btl-tag tag-ex is-unknown" title="No verified task-level example assignment is recorded; unknown is not zero">Examples unknown</span>';
  } else {
    const examplePlus = t._exampleStatus === 'partial' ? '+' : '';
    badges += '<span class="btl-tag tag-ex" title="Derived from verified meta-article source records">' +
      (t._exampleCount ? fmt(t._exampleCount) + examplePlus + ' verified ' + (t._exampleCount === 1 ? 'example' : 'examples') : 'Examples 0') + '</span>';
  }
  if (t.lane) badges += '<span class="btl-tag tag-sop" title="' + esc(t.lane_label || t.lane) + '">' + esc(t.lane) + '</span>';
  const stage = (t.stage && t.stage !== '—') ? '<span class="btl-stage">' + esc(t.stage) + '</span>' : '';
  const art = articleLink(t) + executionHistoryHTML(t, false) +
    (t.download ? '<a class="btl-art" href="' + esc(t.download) + '" target="_blank" rel="noopener">Download full skill suite ⬇</a>' : '');
  let chain = '';
  if (t.before || t.after || t.phase){
    chain = '<p class="btl-chain">' +
      (t.phase ? '<b>' + esc(t.phase) + '</b> · ' : '') +
      (t.before ? 'Browse earlier task <button type="button" data-goto="' + esc(t.before) + '">' + esc(t.before) + '</button>' : '') +
      (t.before && t.after ? ' → ' : '') +
      (t.after ? 'Browse later task <button type="button" data-goto="' + esc(t.after) + '">' + esc(t.after) + '</button>' : '') +
      '<br>These are nearby tasks in the library. Use the guide’s Inputs and Handoff sections to choose what comes before and after your work.</p>';
  }
  return '<article class="btl-row" id="task-' + esc(t.slug) + '" data-id="' + t._id + '" data-slug="' + esc(t.slug) + '">' +
    '<span class="btl-dot dot-' + esc(t.status) + '" aria-hidden="true"></span>' +
    '<div class="btl-row-main">' +
      '<div class="btl-row-top"><h4 class="btl-row-title">' + esc(t.title) + '</h4>' +
        volBar(t.importance) +
        '<span class="btl-status st-' + esc(t.status) + '">' + st.label + '</span>' + stage + '</div>' +
      (t.desc ? '<p class="btl-row-desc">' + esc(t.desc) + '</p>' : '') +
      chain +
      '<div class="btl-row-meta">' + badges + art + '</div>' +
    '</div>' +
    '<div class="btl-row-actions">' +
      '<button type="button" class="btl-mini btl-view" data-view="' + t._id + '">Open guide</button>' +
      '<button type="button" class="btl-mini" data-copy="' + t._id + '">Copy</button>' +
    '</div></article>';
}
el('#btl-cats').innerHTML = DATA.categories.map(function(c, ci){
  return '<section class="btl-cat" id="btl-cat-' + ci + '" style="--cat:' + esc(c.color || '#4f8cff') + '">' +
    '<button type="button" class="btl-cat-head" data-cat="' + ci + '" aria-expanded="false" aria-controls="btl-cat-body-' + ci + '">' +
      '<span class="btl-cat-icon" aria-hidden="true">' + esc(c.icon || '📁') + '</span>' +
      '<span class="btl-cat-info"><span class="btl-cat-name">' + esc(c.name) + '</span>' +
        '<span class="btl-cat-desc">' + esc(c.description || '') + '</span></span>' +
      '<span class="btl-cat-side">' +
        '<span class="btl-cat-match" data-catmatch="' + ci + '" hidden></span>' +
        '<span class="btl-cat-count">' + c.tasks.length + ' tasks</span>' +
        '<span class="btl-chev" aria-hidden="true">▾</span></span>' +
    '</button>' +
    '<div class="btl-cat-body" id="btl-cat-body-' + ci + '" hidden><div class="btl-rows" data-rows="' + ci + '"></div></div>' +
  '</section>';
}).join('');

const renderedCats = new Set();
function ensureRendered(ci){
  if (renderedCats.has(ci)) return;
  const host = el('[data-rows="' + ci + '"]');
  host.innerHTML = DATA.categories[ci].tasks.map(rowHTML).join('');
  renderedCats.add(ci);
}
/* ============================================================
   Filtering engine — search (incl. full skill.md text) + chips
   ============================================================ */
const state = { q: '', status: 'all', open: new Set(), userClosed: new Set(), phase: 'all', minImp: 0, articleKey: '', taskSlug: '' };
const qInput = el('#btl-q'), clearBtn = el('#btl-clear'), resline = el('#btl-resline'), emptyBox = el('#btl-empty');

function setOpen(ci, open){
  const head = el('[data-cat="' + ci + '"]');
  const body = el('#btl-cat-body-' + ci);
  if (!head || !body) return;
  if (open) ensureRendered(ci);
  head.setAttribute('aria-expanded', open ? 'true' : 'false');
  body.hidden = !open;
}
function filterActive(){ return !!(state.q.trim() || state.status !== 'all' || state.phase !== 'all' || state.minImp > 0 || state.articleKey); }

function statusMatch(t){
  if (state.status === 'all') return true;
  if (state.status === 'reviewed') return !!t.instructionReview;
  if (state.status === 'vol5') return (t.importance || 0) >= 5;
  if (state.status === 'vol4') return (t.importance || 0) >= 4;
  return t.status === state.status;
}
function phaseMatch(t){
  if (state.phase === 'all') return true;
  return (t.phase || t.stage) === state.phase;
}

function applyFilters(){
  const q = state.q.trim().toLowerCase();
  const active = filterActive();
  if (!active) state.userClosed.clear();
  let total = 0, shown = 0;
  const counts = { all: 0, 'complete': 0, 'needs-work': 0, 'gap': 0 };

  DATA.categories.forEach(function(c, ci){
    let catMatch = 0;
    c.tasks.forEach(function(t){
      total++;
      const qok = state.taskSlug ? t.slug === state.taskSlug : (!q || t._hay.indexOf(q) !== -1);
      if (qok){
        counts.all++;
        if (t.instructionReview) counts.reviewed = (counts.reviewed || 0) + 1;
        counts[t.status] = (counts[t.status] || 0) + 1;
        if ((t.importance || 0) >= 5) counts.vol5 = (counts.vol5 || 0) + 1;
        if ((t.importance || 0) >= 4) counts.vol4 = (counts.vol4 || 0) + 1;
      }
      const articleOk = !state.articleKey || t._articleKey === state.articleKey;
      t._vis = qok && articleOk && statusMatch(t) && phaseMatch(t);
      if (t._vis){ catMatch++; shown++; }
    });
    c._match = catMatch;

    const pill = el('[data-catmatch="' + ci + '"]');
    if (pill){
      if (active && catMatch > 0){ pill.hidden = false; pill.textContent = catMatch + (catMatch === 1 ? ' match' : ' matches'); }
      else pill.hidden = true;
    }
    el('#btl-cat-' + ci).classList.toggle('is-zero', active && catMatch === 0);

    const shouldOpen = active ? (catMatch > 0 && !state.userClosed.has(ci)) : state.open.has(ci);
    setOpen(ci, shouldOpen);

    if (renderedCats.has(ci)){
      c.tasks.forEach(function(t){
        const r = el('[data-id="' + t._id + '"]');
        if (r) r.hidden = !t._vis;
      });
    }
  });

  CHIPS.forEach(function(ch){
    const n = el('[data-chipcount="' + ch.key + '"]');
    if (n) n.textContent = fmt(counts[ch.key] || 0);
  });

  resline.innerHTML = (!active)
    ? '<b>' + fmt(total) + '</b> tasks across <b>' + fmt(DATA.categories.length) + '</b> categories — search runs through the full text of every skill.md'
    : '<b>' + fmt(shown) + '</b> of <b>' + fmt(total) + '</b> tasks match' + (q ? ' “' + esc(state.q.trim()) + '”' : '') + (state.articleKey ? ' · article hub: ' + esc(state.articleKey) : '') + (state.status !== 'all' ? ' · ' + (STATUS[state.status] ? STATUS[state.status].label.toLowerCase() : state.status) : '') + (state.phase !== 'all' ? ' · phase: ' + esc(state.phase) : '');
  emptyBox.hidden = shown !== 0;
}

function syncChips(){
  CHIPS.forEach(function(ch){
    const b = el('[data-chip="' + ch.key + '"]');
    if (b) b.setAttribute('aria-pressed', state.status === ch.key ? 'true' : 'false');
  });
}
function syncPhases(){
  root.querySelectorAll('[data-phase]').forEach(function(b){
    b.setAttribute('aria-pressed', state.phase === b.getAttribute('data-phase') ? 'true' : 'false');
  });
}
function gotoSlug(slug){
  const t = Object.prototype.hasOwnProperty.call(bySlug, slug) ? bySlug[slug] : null;
  if (!t){ toast('No skill named ' + slug + ' in this build'); return; }
  closeModal();
  state.articleKey = ''; state.taskSlug = slug;
  state.q = slug; qInput.value = slug; clearBtn.hidden = false;
  state.status = 'all'; state.phase = 'all'; state.minImp = 0;
  state.userClosed.delete(t._cat._ci);
  syncChips(); syncPhases(); applyFilters();
  ensureRendered(t._cat._ci);
  const row = el('[data-slug="' + slug + '"]');
  if (row){
    row.scrollIntoView({behavior: reduced ? 'auto' : 'smooth', block:'center'});
    const opener = row.querySelector('[data-view]');
    if (opener) opener.focus({preventScroll:true});
  }
  openModal(t);
}
function gotoArticle(url){
  const key = normalizeArticleUrl(url);
  const mapped = key && Object.prototype.hasOwnProperty.call(byArticle, key) ? byArticle[key] : null;
  if (!mapped || !mapped.length){ toast('No article hub named ' + url + ' in this build'); return; }
  closeModal();
  state.taskSlug = ''; state.q = ''; qInput.value = ''; clearBtn.hidden = false;
  state.articleKey = key; state.status = 'all'; state.phase = 'all';
  syncChips(); syncPhases(); applyFilters();
  mapped.forEach(function(t){ ensureRendered(t._cat._ci); });
  const first = el('[data-slug="' + mapped[0].slug + '"]');
  if (first){
    first.scrollIntoView({behavior:'smooth', block:'center'});
    first.style.outline = '2px solid #4f8cff';
    setTimeout(function(){ first.style.outline = ''; }, 1600);
  }
}
function routeFromUrl(){
  try {
    const params = new URLSearchParams(window.location.search);
    return { task: params.get('task') || '', article: params.get('article') || '' };
  } catch(e) { return {task:'', article:''}; }
}
window.addEventListener('message', function(e){
  if (e.origin !== 'https://blitzmetrics.com') return;
  if (e.data && typeof e.data.btlTask === 'string') gotoSlug(e.data.btlTask);
  if (e.data && typeof e.data.btlArticle === 'string') gotoArticle(e.data.btlArticle);
});
function resetFilters(){
  state.taskSlug = '';
  state.q = ''; qInput.value = ''; clearBtn.hidden = true;
  state.status = 'all'; state.phase = 'all'; state.articleKey = ''; syncChips(); syncPhases(); applyFilters();
}

/* ============================================================
   Copy + toast
   ============================================================ */
const toastEl = el('#btl-toast');
let toastTimer = null;
function toast(msg){
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function(){ toastEl.classList.remove('show'); }, 2400);
}
function copyGuide(t){
  if (!(t.content || '').trim()){
    toast('Guide missing — open this task to see what is needed');
    return;
  }
  copyText(t.content, 'Copied “' + trunc(t.title, 44) + '” skill.md');
}
function copyText(txt, msg){
  function fallback(){
    try{
      const ta = document.createElement('textarea');
      ta.value = txt; ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0';
      document.body.appendChild(ta); ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      toast(ok ? msg : 'Copy failed — open the skill and copy manually');
    }catch(e){ toast('Copy failed — open the skill and copy manually'); }
  }
  if (navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(txt).then(function(){ toast(msg); }, fallback);
  } else fallback();
}
function trunc(s, n){ s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; }

/* ============================================================
   Modal — full skill.md, focus-trapped, Esc/backdrop close
   ============================================================ */
const modal = el('#btl-modal'), mPanel = root.querySelector('.btl-m-panel'),
      mMeta = el('#btl-m-meta'), mTitle = el('#btl-m-title'),
      mSub = el('#btl-m-sub'), mBody = el('#btl-m-body'),
      mCopy = el('#btl-m-copy'), mClose = root.querySelector('.btl-m-close');
let modalTask = null, lastFocus = null, prevOverflow = '';
el('#btl-m-start').addEventListener('click', function(){ if (modalTask) copyText(starterPrompt(modalTask), 'First-run prompt and guide copied'); });

function starterPrompt(t){
  return 'Help me with this task: ' + (t.title || t.slug || 'selected task') + '.\n' +
    'My business and the result I want: [fill in].\n' +
    'My source files or facts: [add links or attach files].\n' +
    'For article work, include the current title, full body, intended readers, and goal.\n' +
    'Save the result here: [fill in].\n' +
    'Actions already approved: [fill in].\n' +
    'Work already started? Attach its saved record, or say “new job.”\n' +
    'Read the guide below. Explain the value and first step in plain words. Check the starting condition, inputs, and required account access. Name any exact missing item. If the guide is missing or unclear, say what needs fixing.\n' +
    'Use the task-specific first-run prompt when provided. Start with one draft or read-only check. Confirm the scope before a step that publishes, sends, spends, changes access, or sets a schedule. Do the work already covered by my instructions.\n' +
    'Check the output against the guide. Save the result, evidence, missing checks, and next owner or task in the stated location. Retain the same execution ID when continuing an unfinished run or retrying it. Write one meta article for this real run with its execution ID and link to the recipe. Do not call a draft, download, or teaching example a completed production result. Schedule repeated work only when I ask for it, and verify its first firing.\n\n' +
    'Task: ' + (t.taskLibraryUrl || 'https://local-service-spotlight.github.io/task-library/?task=' + encodeURIComponent(t.slug || '') + '#task-' + encodeURIComponent(t.slug || '')) + '\n\nGUIDE\n' +
    (t.content || 'Guide missing: ask for the maintained instructions before doing this task.');
}
function firstRunHTML(t){
  const missingExample = /example (?:needed|to be added)|examples?[^\n]{0,30}(?:coming soon|placeholder)|run the meta.article prompt after (?:the )?first real run/i.test(t.content || '');
  const path = (t.content || '').match(/^\*\*The path:\*\*\s*(.+)$/m);
  const steps = path ? path[1].replace(/\.$/, '').split(/\s*→\s*/) : [];
  const diagram = steps.length > 1 && steps.length <= 7 ?
    '<figure class="btl-task-path" aria-label="The path for this task"><ol>' + steps.map(function(step){ return '<li>' + esc(step) + '</li>'; }).join('') + '</ol><figcaption>The path in this guide</figcaption></figure>' : '';
  return '<section class="btl-first-run" aria-label="Start this task"><h2>Try it once</h2>' +
    (t.desc ? '<p>' + esc(t.desc) + '</p>' : '') + diagram +
    '<p>Copy the first-run prompt above. Paste it into your AI app. Add your files and facts, then follow the checks below.</p>' +
    '<details class="btl-prompt-preview"><summary>View or save the first-run prompt</summary><p>If copying does not work, save this text file and give it to your AI app, or select the text below.</p>' +
    '<a class="btl-art" download="' + esc(t.slug || 'task') + '-first-run.txt" href="data:text/plain;charset=utf-8,' + encodeURIComponent(starterPrompt(t)) + '">Save first-run prompt (.txt)</a>' +
    '<textarea readonly rows="7" aria-label="First-run prompt text">' + esc(starterPrompt(t)) + '</textarea><button class="btl-btn-small" data-select-prompt>Select prompt text</button></details>' +
    (missingExample ? '<p><b>This guide still asks for an example.</b></p>' : '') +
    '<p>Need app or account setup? Use the <a href="https://localservicespotlight.com/install/" target="_blank" rel="noopener">setup guide</a>. Test one run before you set work to repeat.</p>' +
    '<details><summary>Review and guide status</summary>' +
    (t.instructionReview ? '<p><b>Steps reviewed.</b> The instructions and teaching example were checked on ' + esc(t.instructionReview.reviewed_at) + '. Check your own result before using it.</p>' : '') +
    '<p>' + esc((STATUS[t.status] || STATUS.gap).label) +
    '. This is a contributor claim; independent guide review is not supplied by that label. Your installation and account access are not checked here. A copied guide is reference material. A schedule is needed only for work you choose to repeat.</p></details></section>';
}

function revealEmbeddedElement(node){
  if (window.self === window.top || !node) return;
  window.parent.postMessage({btlRevealY: Math.max(0, node.getBoundingClientRect().top)}, '*');
}

// In a narrow frame the fixed badges and links can leave only a few lines
// for reading. Keep the controls in reach and scroll the rest in reading order.
const guideInfo = mTitle.parentElement;
const guideHeader = guideInfo.parentElement;
let pathSlot = null;
function fitEmbeddedGuide(compact){
  if (modal.classList.contains('btl-compact-guide') === compact) return;
  const focused = document.activeElement;
  modal.classList.toggle('btl-compact-guide', compact);
  if (compact){
    const path = mBody.querySelector('.btl-task-path');
    mBody.prepend(mTitle);
    mTitle.after(guideInfo);
    if (path){
      pathSlot = document.createComment('guide path');
      path.replaceWith(pathSlot);
      mTitle.after(path);
    }
  } else {
    if (pathSlot) pathSlot.replaceWith(mBody.querySelector('.btl-task-path'));
    pathSlot = null;
    guideInfo.insertBefore(mTitle, mSub);
    guideHeader.prepend(guideInfo);
  }
  if (!modal.hidden && guideInfo.contains(focused)){
    focused.focus({preventScroll:true});
    if (compact) focused.scrollIntoView({block:'nearest', inline:'nearest'});
  }
}

function openModal(t){
  if (!t) return;
  fitEmbeddedGuide(false);
  modalTask = t;
  lastFocus = document.activeElement;
  const st = STATUS[t.status] || STATUS.gap;
  mMeta.innerHTML = '<span class="btl-status st-' + esc(t.status) + '">' + st.label + '</span>' +
    volBar(t.importance) +
    '<span class="btl-m-cat">' + esc((t._cat.icon ? t._cat.icon + ' ' : '') + t._cat.name) + '</span>' +
    ((t.stage && t.stage !== '—') ? '<span class="btl-stage">' + esc(t.stage) + '</span>' : '') +
    (t.lane ? '<span class="btl-stage">' + esc(t.lane) + '</span>' : '');
  mTitle.textContent = t.title;
  mSub.innerHTML = '<code class="btl-slug">' + esc(t.slug || 'skill') + '.skill.md</code>' +
    articleLink(t) +
    (t.download ? '<a class="btl-art" href="' + esc(t.download) + '" target="_blank" rel="noopener">Download full skill suite ⬇</a>' : '');
  mBody.innerHTML = firstRunHTML(t) + '<details class="btl-run-details"><summary>Run history and delivery proof</summary>' + executionHistoryHTML(t, true) + '</details>' +
    renderMD(t.content || '*No skill.md captured yet — this task is a gap to close on the next run of the loop.*');
  prevOverflow = document.body.style.overflow;
  const embedded = window.self !== window.top;
  if (embedded){
    fitEmbeddedGuide(window.innerWidth <= 540);
    /* Inside the WP iframe the frame is content-height, so fixed+vh sizing
       breaks: anchor the panel at the clicked row (guaranteed on-screen)
       and cap its height to a real screen's worth. */
    const anchorY = lastFocus ? lastFocus.getBoundingClientRect().top + window.scrollY : 0;
    const cap = Math.min(Math.round((screen.availHeight || 900) * 0.78), 760);
    modal.style.position = 'absolute';
    modal.style.height = document.documentElement.scrollHeight + 'px';
    modal.style.alignItems = 'flex-start';
    const panel = modal.querySelector('.btl-m-panel');
    if (panel){
      /* The parent needs the final position, not a moving entrance transform. */
      panel.style.animation = 'none';
      panel.style.marginTop = Math.max(anchorY - 120, 8) + 'px';
      panel.style.maxHeight = cap + 'px';
    }
  } else {
    document.body.style.overflow = 'hidden';
  }
  modal.hidden = false;
  if (embedded) window.scrollTo(0, 0);
  mBody.scrollTop = 0;
  mClose.focus({preventScroll:true});
  revealEmbeddedElement(mPanel);
}
function closeModal(){
  if (modal.hidden) return;
  modal.hidden = true;
  fitEmbeddedGuide(false);
  modal.style.position = ''; modal.style.height = ''; modal.style.alignItems = '';
  const panel = modal.querySelector('.btl-m-panel');
  if (panel){ panel.style.marginTop = ''; panel.style.maxHeight = ''; panel.style.animation = ''; }
  modalTask = null;
  document.body.style.overflow = prevOverflow;
  if (window.self !== window.top) window.scrollTo(0, 0);
  if (lastFocus && lastFocus.focus) lastFocus.focus({preventScroll:true});
  revealEmbeddedElement(lastFocus);
}
/* Frame height can arrive after a fast click. Recompute in viewport coordinates
   after that resize, when the browser has clamped the frame scroll position. */
window.addEventListener('resize', function(){
  if (window.self === window.top || modal.hidden) return;
  fitEmbeddedGuide(window.innerWidth <= 540);
  requestAnimationFrame(function(){ if (!modal.hidden) revealEmbeddedElement(mPanel); });
});

function trapFocus(e){
  const items = modal.querySelectorAll('button, a[href], summary, textarea, input, select, [tabindex]:not([tabindex="-1"])');
  const list = Array.prototype.filter.call(items, function(n){ return n.offsetParent !== null || n === mBody; });
  if (!list.length) return;
  const first = list[0], last = list[list.length - 1];
  if (e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
}

/* ============================================================
   Events — one delegated listener keeps the DOM light
   ============================================================ */
root.addEventListener('click', function(e){
  if (e.target.closest('[data-select-prompt]')){ const prompt = mBody.querySelector('.btl-prompt-preview textarea'); if (prompt){ prompt.focus(); prompt.select(); } return; }
  const view = e.target.closest('[data-view]');
  if (view){ openModal(byId[view.getAttribute('data-view')]); return; }

  const cp = e.target.closest('[data-copy]');
  if (cp){
    const t = byId[cp.getAttribute('data-copy')];
    if (t) copyGuide(t);
    return;
  }

  const head = e.target.closest('.btl-cat-head');
  if (head){
    const ci = parseInt(head.getAttribute('data-cat'), 10);
    const isOpen = head.getAttribute('aria-expanded') === 'true';
    if (filterActive()){
      if (isOpen) state.userClosed.add(ci); else state.userClosed.delete(ci);
    } else {
      if (isOpen) state.open.delete(ci); else state.open.add(ci);
    }
    setOpen(ci, !isOpen);
    return;
  }

  const chip = e.target.closest('[data-chip]');
  if (chip){
    state.status = chip.getAttribute('data-chip');
    syncChips(); applyFilters();
    return;
  }
  const ph = e.target.closest('[data-phase]');
  if (ph){
    const id = ph.getAttribute('data-phase');
    state.phase = state.phase === id ? 'all' : id;
    syncPhases(); applyFilters();
    const chips = el('#btl-chips'); if (chips) chips.scrollIntoView({behavior:'smooth', block:'center'});
    return;
  }
  const go = e.target.closest('[data-goto]');
  if (go){
    gotoSlug(go.getAttribute('data-goto'));
    return;
  }

  if (e.target.closest('#btl-expand')){
    state.userClosed.clear();
    DATA.categories.forEach(function(c, ci){ state.open.add(ci); });
    applyFilters();
    return;
  }
  if (e.target.closest('#btl-collapse')){
    state.open.clear();
    DATA.categories.forEach(function(c, ci){ state.userClosed.add(ci); });
    applyFilters();
    return;
  }
  if (e.target.closest('#btl-reset')){ resetFilters(); return; }
  if (e.target.closest('#btl-clear')){
    state.taskSlug = ''; state.q = ''; state.articleKey = ''; qInput.value = ''; clearBtn.hidden = true;
    applyFilters(); qInput.focus();
    return;
  }
  if (e.target.closest('#btl-m-copy')){
    if (modalTask) copyGuide(modalTask);
    return;
  }
  if (e.target.closest('[data-close]')){ closeModal(); return; }
});

qInput.addEventListener('input', debounce(function(){
  state.taskSlug = '';
  state.articleKey = '';
  state.q = qInput.value;
  clearBtn.hidden = !qInput.value;
  applyFilters();
}, 120));
qInput.addEventListener('search', function(){
  state.taskSlug = '';
  state.articleKey = '';
  state.q = qInput.value;
  clearBtn.hidden = !qInput.value;
  applyFilters();
});

document.addEventListener('keydown', function(e){
  if (modal.hidden) return;
  if (e.key === 'Escape'){ e.preventDefault(); closeModal(); }
  else if (e.key === 'Tab'){ trapFocus(e); }
});

/* ============================================================
   Go
   ============================================================ */
// Keep a query typed while data.json and this script were still loading.
state.q = qInput.value;
clearBtn.hidden = !qInput.value;
applyFilters();
const linkedRoute = routeFromUrl();
if (linkedRoute.task) gotoSlug(linkedRoute.task);
else if (linkedRoute.article) gotoArticle(linkedRoute.article);
})();
