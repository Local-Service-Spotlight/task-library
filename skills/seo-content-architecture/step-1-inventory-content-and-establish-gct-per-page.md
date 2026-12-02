---
name: step-1-inventory-content-and-establish-gct-per-page
description: "Know what each page is for before you change its links."
category: SEO & Content Architecture
stage: —
definitive_article: /internal-linking
status: complete
---

# Step 1: List pages and their purpose

Make one list of your live pages before you change their links. This helps you spot missing pages and see who each page helps. Use this list to start the [internal-linking process](https://blitzmetrics.com/internal-linking/), which connects readers to the right next page.

**The path:** List live pages → Check missing URLs → Note each page’s job → Share checked list

[Goals, Content, Targeting (GCT)](https://blitzmetrics.com/gct-business-strategy/) means the result you want, the source material you have, and the people you want to help. Write those three things for each major page.

**Start when:** The six-step internal-linking process is starting or the maintained content inventory is stale.

## Inputs

- Published URL exports from the actual CMS/source, current sitemap, rendered crawl and their dates.
- [Map actual content roles](https://local-service-spotlight.github.io/task-library/?task=map-content-hierarchically-root-trunk-branches-leaves#task-map-content-hierarchically-root-trunk-branches-leaves) conventions and [Goals, Content, Targeting: the result, source material and people served](https://blitzmetrics.com/gct-business-strategy/) for the result, actual material and people each page serves.
- The existing working inventory, access scope, link-count definition and current opening review evidence where available.

## Steps

1. Open the maintained inventory and record its prior date and scope before collecting data. Export all published content types in scope, including Posts and Pages where used, and reconcile them with sitemap and crawl. A crawl alone can miss unlinked URLs. Record separate counts by source and content type. Give every difference a row and a reason: a matched page, an alias or redirect, a confirmed exclusion, an access problem, or an unresolved gap. Save evidence for each reason; do not silently drop a URL to make the totals match.
2. Keep one row per actual canonical content item with URL, source ID/type, title, publish/modified dates, current source revision, categories/tags where supported and page owner if known. Retain aliases and redirects in separate fields so normalization does not erase a real split or routing issue. Check the actual page, source ID, canonical tag and redirect destination before combining records; a matching URL pattern alone is not proof.
3. Add incoming and outgoing link counts with their extraction source and date. Distinguish rendered-body links from theme navigation and count unique sources consistently. Record missing data as unknown. A category, mapped parent or outgoing link does not prove that another page links into this one.
4. Read each major page and write its specific [Goals, Content, Targeting: the result, source material and people served](https://blitzmetrics.com/gct-business-strategy/). State the reader’s actual situation and desired action, the real method or proof supplied, and who the page serves. For money pages, use the genuine offer and buying path; for a recipe, identify the task result rather than a generic traffic goal.
5. Assign the honest content role and map location. Use the current tree legend without inventing a separate homepage/root node. Task recipes, topic hubs, service pages, supporting stories and utility pages have different jobs even if they share keywords; their evidence and readiness states stay distinct.
6. Retain the exact first two or three sentences and their source revision, then bring forward the [Review the opening and context](https://local-service-spotlight.github.io/task-library/?task=step-7-write-hook-and-establish-context#task-step-7-write-hook-and-establish-context) semantic review. Check grade-five context, why the reader should care, useful outcome and the body’s supporting mechanism. Save quoted reviewer evidence; unchecked pages stay unknown and failures go to the existing owner.
7. Flag missing purpose, orphan candidates, possible duplicates, weak proof and unresolved roles as separate findings. A missing brief requires investigation, not automatic deletion or consolidation. Save the dated inventory, source exports, crawl date, count reconciliation and evidence links as one handoff package. Keep the prior snapshot. Assign each unresolved gap to an owner or mark the owner unknown. A partial package may support planning, but it is not a completed inventory.

### Check previous addresses

Look for former URLs in a dated site export, an earlier inventory or an approved redirect map. A current sitemap can omit them. Use the exact addresses in the source. Open each one as a signed-out visitor, record its HTTP status, then follow any redirects and record the final URL and status. Open the documented replacement separately. Check its status, declared canonical URL and whether its heading and content answer the same reader need.

In the existing inventory, keep the old URL, its source, the observed result and the verified replacement together. If an old URL is broken or leads elsewhere, send that row to the site’s publishing owner for a redirect decision. When there is no equivalent page, mark the replacement unresolved. Do not guess a former address or send a retired location to the homepage by default. After an approved change ships, open the old URL again and record the result.

## Definition of done (QA checklist)

Quality assurance (QA) means checking the actual result against its agreed requirements. Follow the [Article Guidelines](https://localservicespotlight.com/article-guidelines/).

- [ ] Source, sitemap and crawl counts are recorded by content type. There are zero unexplained differences: each mismatch has a retained row, disposition and evidence.
- [ ] No unresolved in-scope URL or required field is hidden by an exclusion or a made-up value. Unresolved items keep the result partial and name the next action and owner.
- [ ] Major pages have specific reader purpose, actual content and targeting; unknowns are not filled with generic promises.
- [ ] Counts, roles, exact opening revisions and quoted review evidence have clear sources and states.
- [ ] Existing page rows retain the exact opening/revision and `step-7-write-hook-and-establish-context` review for reader/situation, reason to care, useful outcome and supporting mechanism; unchecked pages stay UNKNOWN, and failures route to the existing owner
- [ ] Save the exact grade-five opening and quoted semantic review from the linked hook task; a reading score alone does not approve the promise.
- [ ] The exact output, source revision, reviewer evidence and remaining owner action are saved.
- [ ] For any reader-facing output, the short grade-five opening states the reader’s useful outcome and supporting method or proof. The body delivers that promise; a useful authentic visual appears in the first screen. Retain exact text and quoted reviewer evidence.

## Example(s)

**Fictional teaching example. This is not a client result or proof of a completed run.**

A site export lists forty pages, but a crawl finds thirty-eight. Keep both missing URLs in the list. Check whether each is unlinked, blocked, redirected or outside the agreed scope before deciding what to do. This starter table shows how to retain those questions. The example.invalid domain is reserved for examples; do not crawl these fictional addresses.

```csv
source_id,url,in_export,in_sitemap,in_crawl,disposition,evidence,next_action,owner
F001,https://example.invalid/guide-a,yes,yes,yes,match_candidate,not_checked,verify_page_and_source_id,unassigned
F002,https://example.invalid/guide-b,yes,yes,no,crawl_gap,not_checked,check_access_and_incoming_links,unassigned
F003,https://example.invalid/old-guide,yes,yes,yes,possible_alias,not_checked,check_redirect_and_target,unassigned
F004,https://example.invalid/private-form,yes,no,no,scope_question,not_checked,confirm_scope_before_excluding,unassigned
```

Add the page purpose, title, dates, source revision, content role, link counts and opening-review fields required above. This is a starter table, not a complete inventory. A missing URL does not prove an orphan page, and none of these sample rows has passed review.

## Handoff and Content Factory context

Send the package with its scope, date, source revisions, count reconciliation, link-count method, exact opening quotes and review states. Include remaining issues, their next actions and owners. [Review the supported taxonomy](https://local-service-spotlight.github.io/task-library/?task=step-2-fix-categories-and-tags-in-wordpress#task-step-2-fix-categories-and-tags-in-wordpress) uses that inventory to check how pages are grouped. [Plan relevant links and orphan repairs](https://local-service-spotlight.github.io/task-library/?task=step-3-identify-money-pages-and-orphan-pages#task-step-3-identify-money-pages-and-orphan-pages) receives genuine offers and incoming-link gaps; unresolved opening checks stay with their named owner.

This task supports the [Content Factory: Produce, Process, Post and Promote](https://localservicespotlight.com/content-factory/). The list helps plan page work during Process and check links during Post. It uses published pages and their source records; it hands checked page purposes and gaps to taxonomy and link planning. It does not create clips or ads.

## Start with an agent

Give the [AI worker](https://blitzmetrics.com/build-agents/) this recipe, the real inputs, desired result and actions already authorized. Ask for the saved output, sources, checks and next owner. A [skill is a written recipe](https://localservicespotlight.com/plugin/); loading one does not prove account access or perform the task. Use the [installation guide](https://localservicespotlight.com/install/) if reusable setup is needed. A ZIP is a source snapshot, not an access grant or automatic update.

Use the app’s actual supported tools and verified file/account access. Keep a missing human verification step with its real owner. Recurring work needs its own configured job, trigger, timezone and observed result; this guide creates no schedule. Before any media playback, mute the player and set its volume to zero. If silence cannot be verified first, use captions, frames, metadata or another silent check.

## Record the real execution

Open the run record when work begins. Keep one execution ID, starting recipe revision, real inputs and current state. Write the [meta article, the record of this execution](https://blitzmetrics.com/meta-article-prompt/) with actual steps, results, checks, failures and next owner. Writing is required; public release follows existing authority. Link it to this recipe and the [Task Library](https://local-service-spotlight.github.io/task-library/).

Reuse the same execution ID for internal checks, revisions, retries and meta writing. A blocked run stays open with its dependency and owner, without an invented finish time. Dated public examples and distinct verified execution counts remain separate. Propose the smallest source-backed recipe improvement when the actual evidence reveals a defect.

## Definitive article & links

- [Maintained source guide](https://blitzmetrics.com/internal-linking/)
- [This task in the Task Library](https://local-service-spotlight.github.io/task-library/?task=step-1-inventory-content-and-establish-gct-per-page#task-step-1-inventory-content-and-establish-gct-per-page)
- [Article Guidelines](https://localservicespotlight.com/article-guidelines/)
- [Definitive article and task recipe standard](https://blitzmetrics.com/definitive-article-guide/)
- [How recipes and run records fit together](https://localservicespotlight.com/meta-articles/)

## Review and evidence still needed

The inherited contributor status is `complete`. It is preserved, not promoted by this rewrite. That label alone does not prove document readiness, account access, an actual execution or a client result.

The fictional example teaches the method and does not fill a real-run evidence gap. A named semantic reviewer must check the actual opening, full method, sources and handoff. Check the useful opening visual in the normal rendered guide at the current required desktop and mobile sizes, including 1280 × 800 and 390 × 844. Source readability checks do not prove public presentation or task execution.
