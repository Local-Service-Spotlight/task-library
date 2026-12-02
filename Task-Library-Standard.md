# The LSS Task Library Standard
Use this standard to make work clear for your team. Write the steps, show a useful example, and check the result. Link each guide to its [real run records](EXECUTION-LEDGER.md) so the next person can learn from them.

A [definitive article](https://blitzmetrics.com/definitive-article-guide/) is the main guide for its topic. A task recipe gives the steps for a job. A skill file holds its steps for an AI app. A [meta article](https://blitzmetrics.com/meta-article-prompt/) records one real run and its proof.

**Source of truth:** [Definitive article guide](https://blitzmetrics.com/definitive-article-guide/) and the [Task Library Dashboard](https://blitzmetrics.com/task-library-dashboard/). Use the current published Definitive Article Guide for article requirements and this standard for Task Library source, registration, and verification.
**Purpose:** one standard that writers and AI agents follow to bring every registered task up to standard — each one documented, downloadable as a skill, and connected through the [SEO Tree](https://blitzmetrics.com/seo-tree/). Counts are always derived from the registry/build; never type a task or article count into copy.

---

## The model: three artifacts per task
A task is a repeatable recipe with an explicit starting state and checked result. A topic or entity hub, reference, comparison, story, and task recipe are different page roles. Related topic pages support the task; they do not become task recipes merely because they have a clear opening or visual.

Every actual task in the library targets **three linked artifacts**, and they point at each other. A missing or incomplete artifact stays visibly in progress; a URL mapping alone never makes a page definitive.

1. **Definitive Article** — the reader-facing recipe for the exact task, at one stable canonical URL tied to its permanent Task Library slug. Connect it to its parent topic in the SEO Tree. Reuse an existing exact canonical recipe and preserve its URL. A parent hub can teach the wider method while its tasks each have their own steps and checks. Use the approved canonical domain. Declare one working copy. Remap an archive only when the replacement has content parity and passes validation.
2. **GitHub skill source** — the maintained, versioned `SKILL.md` or named equivalent that an agent follows. It is the source for task instructions when copies disagree. The article, public library entry and downloadable guide should agree with the reviewed source revision.
3. **Meta articles** — records of actual attempts, linked to the exact task and recipe. Use one execution ID across retries and revisions. Link a public-safe record from the recipe when publication is authorized. Use verified lessons to improve the source and its published forms.

> The task card links to the recipe, the recipe links back to the exact task and up to the parent hub, and real run records link back to the recipe. A shared hub link serves as navigation while a task recipe is being prepared.

## Bidirectional Task Library links

- **Task → article:** every mapped Task Library card links to its final canonical article URL. The visible label is derived from the URL-level ready/WIP state; a mapping alone cannot produce a definitive label.
- **Article → exact task:** use `https://local-service-spotlight.github.io/task-library/?task=<permanent-task-slug>#task-<permanent-task-slug>` when an article names one exact SOP. The query drives filtering; the stable fragment identifies the row.
- **Article → all mapped tasks:** use `https://local-service-spotlight.github.io/task-library/?article=<URL-encoded-canonical-article-URL>` in the definitive marker or evidence footer. The dashboard normalizes scheme, `www`, trailing slash, query, and fragment exactly as the build does, then shows every task mapped to that hub.
- The generated `articleHubs[]` index and each task's `taskLibraryUrl` are the machine-readable owners of these reverse URLs. Do not hand-build a second mapping in WordPress.
- An archive or redirecting alias may point readers to the current standard, but tasks and reverse links map only to the approved canonical URL. An archive leaf never receives a Definitive badge.

---

## What a ready document proves

Task status `complete` is the contributor’s recorded claim that the instructions are complete. Independent document review still needs evidence for the exact revision. It does not prove a client task was executed, accounts were connected, a skill was installed, a schedule fired, or an outcome was certified. Keep required access, observed access, human approval and actual execution evidence separate. Every document starts with two or three grade-5 sentences explaining what it is, why it helps the reader, and how it connects to a larger process, a prerequisite, or the next task. Explain that relationship and link its maintained guide when one exists. Name the reader's first action.

## Record which instruction requirements passed

An exact-file review proves that someone examined the guide. The separate **Instruction requirements checked** gate shows what that review found. Record its checklist in the existing `build/instruction-reviews.json` entry, next to the source hash, review date, reviewer and scope. This is evidence about a task already in the registry, not a new task list.

Use `standards: {"version": 1, "checks": {...}}` with exactly these five named checks:

| Check | What the reviewer must establish |
|---|---|
| `opening` | The first two or three sentences explain what, why and a useful connection in plain words, with a maintained link when available. Quote the opening and explain its meaning; save a readability diagnostic. Require the useful first-screen visual and its actual review where this task produces a page. |
| `recipe` | The trigger, inputs, access, prerequisites, ordered steps and measurable done state let another worker repeat the task. Installation, account access, a checked first run and optional scheduling are distinct. |
| `links` | Named concepts, prerequisite tasks and the next task point to the intended maintained sources. Check the target's meaning and availability; preserve UNKNOWN when it cannot be checked. A plausible URL is not evidence. |
| `evidence` | Claims and examples agree with the available source. Teaching examples are labeled, real-run gaps remain visible, and the guide requires truthful proof from actual work. This instruction check does not create a real example or accepted execution. |
| `handoff` | The guide names the checked artifact, receiving task or function, remaining issues and true place in the Content Factory. A list of neighboring tasks is not a handoff. |

Each check has exactly `state`, `reason` and `evidence`. Use `pass`, `unmet`, `hold` or `unknown`; include a specific reason (up to 600 characters) and public-safe quoted text or section reference (up to 1,200 characters). Keep private paths and client evidence outside the public repository. The validator checks structure, not whether a reviewer's claim is true; an independent reviewer must inspect the source and evidence.

All five explicit passes are required to pass this instruction gate. Holds, failures and unknowns remain visible. A source edit expires the checklist; do not copy its old verdict onto new bytes. Older reviews without a checklist retain their exact-file review status and get UNKNOWN for instruction requirements. Contributor status, article certification, real examples, accepted results and new-user setup still need their own evidence.

## The Ten Requirements of a Definitive Article
Apply the [published ten requirements](https://blitzmetrics.com/definitive-article-guide/) to the exact article revision and its declared role. Keep a gap visible until there is evidence it passes.

1. **Specific Goal, Content and Targeting in the opening** — make the reader's actual situation, reason to care, useful outcome and supporting mechanism clear in the first two or three sentences at grade 5 or below. Lead with a concrete problem, useful finding or true moment. In those same first sentences, explain one useful connection to the larger process, a prerequisite, or the next task, with a link to its maintained guide when available. The reviewer must quote the relationship and check that the linked page supports it. The body must deliver the promise. Explain unfamiliar terms on their first mention and link the maintained owned explanation. A keyword, grade score or generic audience label cannot approve meaning.
2. **The complete process / framework for the declared page role** — a task recipe must name its trigger or starting state, inputs and required access, prerequisite tasks and their checked outputs, ordered steps with expected results, measurable completion criteria, and the receiving task or handoff. A topic hub may teach a framework and link its recipes. Do not give a reference or story a page-wide recipe label.
3. **Relevant verified examples** — link the real evidence that demonstrates this method or task, with a brief explanation of what each source proves. A count, copied story or unrelated mention is not completion evidence. Preserve failures and incomplete results honestly.
4. **Links to related concepts and entities** — cross-link the other definitive articles and route named people, companies, tools, and concepts through the Entity Destination Rules below (builds the entity graph).
5. **Links to the course/guide/service** — as a CTA near the bottom, not as the core content.
6. **Compliance with the [maintained Article Guidelines](https://localservicespotlight.com/article-guidelines/)** — title <60 chars; meta description <160; primary keyword in first paragraph; H2/H3 structure; short paragraphs; active voice; no AI-fluff phrases; no stock images; entity-linking decision tree for internal links.
7. **One stable address** — use the canonical slug URL for each task recipe and put that exact URL on its Task Library row. Use short memorable aliases for major topic hubs. Preserve existing canonical URLs and verify where an alias lands.
8. **Article-specific lead visual and a map for connected subjects** — use an actual process, screenshot, photograph, source player or diagram in the served markup. A connected subject needs a map with named components, real dependencies, branching or feedback where applicable, and its place in the SEO Tree. Link usable nodes and put an equivalent plain-text explanation directly below the map. Verify readability and no overflow before scrolling at 1440 × 860 and 390 × 844. Content Factory recipes also show their actual stage, prerequisite, handoff and feedback from the run record in the lower task context. Use the full canonical Content Factory diagram when it is needed to explain the workflow, and highlight the actual stage. The framework map is orientation, not generic hero art; it must not displace the article's primary evidence. For a page outside the Content Factory, do not force a generic Content Factory diagram. Keep media silent during QA.
9. **Third-party corroboration** — seek relevant media, conference talks, podcasts and practitioner evidence. Explain what each source establishes. Mark missing evidence explicitly.
10. **Agent details** — end the body of each task recipe and each hub that names agent-executed tasks with this section, before the FAQ and footer. In order, give the task slug, canonical URL, SEO Tree parent and source revision; the maintained GitHub source and precedence; the public-safe access route; what to verify at the destination and save; and known failure modes with their tell and fix or an explicit unverified check. Revise the affected fields when a verified lesson changes the procedure.

---

## Entity Destination Rules
Explain unfamiliar language and apply this decision tree to the **first useful mention only**, with descriptive 3–6 word anchor text. Avoid repeating the same link; repeat it only when a later section needs a useful pointer.

1. **Person with a verified personal-brand site** → that person's own site. Example: Dennis Yu points to `dennisyu.com`, not a WordPress author archive.
2. **Company or organization** → its verified official site only when the approved link rules allow it. Keep internal account information out of public copy, downloadable files, review records and meta articles. Never describe a person or company as a “former client,” “inactive client,” or “no longer a client” in public content. A historical example can describe verified work and its date without revealing relationship status. Private evidence can guide the decision without being disclosed. For an outside entity in explanatory copy, use our maintained guide when available; preserve direct primary-proof and required-action links at their actual step.
3. **Tool, platform, or method with an LSS training article** → the internal hands-on article that teaches the task. The official product site may be linked separately at the execution step where the reader must open the tool; it does not replace our training link in explanatory copy.
4. **Named entity without a verified home or relevant internal article** → plain text until verified. Never guess a domain, personal site, or destination.

These links exist to help the reader identify the entity and complete the task. Check major concepts even when the draft has no link to them yet. Search the Task Library and maintained owned guides first. Explain the term in a short phrase and link the first useful mention to the guide that actually teaches it. Follow the [SEO Tree](https://blitzmetrics.com/seo-tree/): supporting pages point to their main guide; the main guide points back where a subtask or example helps readers. Do not add reciprocal links that have no reader benefit.

Use the existing Asset Tracker to record the entity, aliases, evidence, one owner URL and its supporting pages. Look up the concept owner in the Canonical Directory and the task in the Task Library. A private relationship or client roster helps set priorities. Start with active clients, team members, figureheads, friends and their companies, plus current revenue drivers and topics named in the business's Goals, Content, Targeting brief. Keep lower-priority objects, places and people in scope for later passes. Publish relationship details only to the extent the source and permissions support.

For a firsthand claim, identify who did what, when, and which observable result or lesson followed. In the work record, cite the permitted source at the point that supports the claim, such as a recording timecode, job photo or dated deliverable. Record the checked public owner and reciprocal body links. Keep missing evidence, conflicting owners and external edits pending against their original subject.

Create a new concept article only when it serves a distinct reader need, has enough evidence and useful instruction to stand on its own, and has a clear parent and next step. If it would be thin or duplicate an existing guide, improve that guide or define the term in place. Record a missing-guide gap; never guess a URL or mark an unavailable destination checked.

Name the current organization **Local Service Spotlight (LSS)**. An article hosted at `blitzmetrics.com` is still LSS guidance; the domain does not determine the company name. Preserve stable URLs, exact historical quotations and technical identifiers. This naming rule does not authorize a domain migration.

---

## When a page may display “Definitive”
The visible label is a validation result, not a writing style or a manually chosen badge.

- The build groups tasks by normalized article URL. A hub is `ready` only when **every task mapped to that URL is `complete`** and no reviewed semantic-certification hold is active. One `needs-work` or `gap` task keeps the entire hub `wip`; a missing article mapping is excluded from article counts.
- A semantic mismatch in the live hub may force the URL to `wip` without falsifying any completed task. Reviewed holds live in `build/article-certifications.json`, require a dated reason, and may only downgrade readiness. Remove a hold only after the hub itself is corrected and reviewed against its authoritative framework or SOP.
- A task-recipe label requires an actual recipe contract; a topic/entity hub, reference or supporting article keeps its own role. Only a task recipe may use **Definitive SOP**. Only a `ready` hub may show the consistent **Definitive article** marker near the top of the page and the **Definitive article ↗** label in the Task Library.
- A `wip` hub must show **Article in progress** where a status label is useful. It must not carry a green/definitive badge merely because the page is published or mapped.
- Catalog readiness and absence of a hold are necessary, not positive semantic certification. Before a Definitive marker, an actual reviewer must confirm the declared role and scope, owner, detailed steps, links, source evidence and acceptance results for that exact revision. Record the reviewer and evidence; neither a mapping nor the build supplies that judgment.
- Record task-specific semantic evidence in the existing `build/article-certifications.json`, using the ten explicit checks and separate revision-observation schema in `build/ARTICLE-SEMANTIC-REVIEWS.md`. Record evidence for the current ten article requirements in those checks. Include Agent details under `publicationStandards` and identify what verifies each required field. The observation must name the same task, exact mapped URL and representation, be at least as new as the review, match its source hash and be no more than 24 hours old at build time. Missing, failed, older or stale observations stay `unknown`; a different observed hash is `unmet`. The build never fetches a live page to renew this evidence. Existing URL-level holds always win.
- Re-run live page QA before promotion: the build state is the catalog receipt, while rendered content, links, diagram placement, schema, and mobile layout are the publication receipt.

---

## The 10-Step Creation Process
Run in order for any task in a Yellow/Red (Needs Work / Gap) state:

1. **Identify the concept** and find every existing article that mentions it (the hub organizes them, doesn't replace them).
2. **Write the specific GCT opening** in two or three short sentences at grade 5 or below. Explain the reader's situation, why this matters, the useful outcome and how the task helps. Within those first sentences, explain one useful connection to the larger process, a prerequisite, or the next task and link the maintained guide when available. A meaningful task visual may lead. Save the exact opening and quoted reviewer evidence in the existing run receipt; the body must deliver its promise.
3. **Document the process/framework** (the SOP — this is what the skill.md mirrors).
4. **Link the relevant verified examples** (1–2 sentences explaining what each source proves).
5. **Cross-link related concepts and entities** using the Entity Destination Rules (other definitive articles, verified personal sites, verified company sites, and internal training for tools).
6. **Link to the course/service** (CTA).
7. **Confirm the address.** Check the exact canonical recipe URL or the major hub’s short alias, as applicable.
8. **Add the article-specific lead visual above the fold and the task's lower Content Factory context**; preserve the real workflow and do not force a task map onto a non-recipe page.
9. **Add relevant corroboration and Agent details.** Check the five Agent details fields against the current source revision.
10. **Write the execution meta article and verify the result.** Write one after every actual task execution, including failed, partial and blocked work. Publication is separately authorized; verify the live result if publication occurred. Link the canonical recipe and exact Task Library task, register the distinct execution ID with evidence, and apply any reviewed lesson that changes the recipe to the GitHub source, article steps and Agent details. Update the checklist that would have caught the issue and name the upkeep check, its owner and how it detects staleness. Revisions and internal checks stay on the parent ID. Add the visible Definitive marker only after the URL-level ready gate passes.

---

## Where definitive articles live
- Identify the current publishing source and authorized release route for the exact site. The WordPress conventions below apply only where WordPress is the supported editor. A static export preserves editorial structure and uses its maintained source and reviewed release path.
- Default new editorial guides to a **Post** when appropriate. Preserve the type, stable URL and durable source of an existing canonical **Page** or Post; this standard does not authorize migration or replacement.
- Assigned to the **Definitive Articles** category only after the URL-level hub is `ready`. A published WIP article stays in its operating/topic category and is not taxonomically presented as definitive.
- Carries the canonical Task Library category or categories represented by its mapped tasks, using names from `build/categories.json`; do not invent a near-duplicate category. Each task has exactly one library category, but a shared hub may represent several.
- Tagged with every **Content Factory stage** represented by its mapped tasks (`Stage: Produce | Process | Post | Promote`) and no others, plus the smallest useful set of existing cross-cutting **Topic:** tags. A hub with no task in the four phases omits the Stage tag. Reuse canonical tag slugs; do not create spelling, punctuation, singular/plural, or capitalization variants.
- The category, stage, article URL, and task status must agree with the corresponding `skill.md` frontmatter and registry entry. This lets agents query the REST API without translating competing taxonomies.
- Prefer the **standard block editor (Gutenberg)** for a new editorial guide when appropriate. Preserve an existing Cornerstone or other builder page and use its supported durable save pipeline. Verify both the stored source and anonymous public result; editing an empty raw post body is not a builder save.

---

## The skill.md standard (one file per task)
Every task gets a `skill.md` an agent can run. House format — keep it tight, SOP-grade, and grounded in the definitive article:

For any task that creates a document, report, presentation, page, article or landing page,
the opening and QA inherit the [maintained specific-GCT source
rule](https://github.com/dennisyu/local-service-spotlight-skills/blob/main/standards/every-article-and-project-starts-with-specific-gct.md).
Use `step-7-write-hook-and-establish-context` as the detailed writing/review station.
Adapt the value to the actual reader: an audit supports a decision, a guide enables a
task, and a money page connects relevant proof to the offer and buying action. Do not
paste an entrepreneur pitch or unsupported conversion promise onto every artifact.
The first page/screen pairs that short opening with a meaningful authentic visual;
later document pages lead with their own useful takeaway. Retain the exact text,
revision, reviewer quotations and PASS/FAIL/UNKNOWN reasons in the existing receipt.
This changes the content contract, not publishing, delivery or scheduling authority.

```markdown
---
name: <kebab-case-task-slug>
description: <one sentence — what running this skill accomplishes, and for whom>
category: <exact canonical category name from build/categories.json>
stage: <Produce | Process | Post | Promote | — >        # Content Factory stage if applicable
definitive_article: <short blitzmetrics.com path, absolute URL on another approved canonical domain, or "GAP — to be written">
status: <complete | needs-work | gap>
---

# <Task Name>

**Use this when** <the trigger situation, in one line>.

## Inputs
- <what the agent/operator needs before starting>
- <for a reader-facing artifact: actual reader/situation, useful outcome, source evidence and relevant opening visual>

## Steps
1. <imperative, concrete step>
2. ...
   (Mirror the definitive article's process exactly; this section IS the SOP.)

## Definition of done (QA checklist)
- [ ] <objective, checkable pass criteria — what "good" looks like>
- [ ] Linked back to the definitive article and relevant siblings
- [ ] Complies with [Article Guidelines](https://localservicespotlight.com/article-guidelines/) (if it publishes content)
- [ ] If it creates a reader-facing artifact, the short opening makes relevance, useful outcome and supporting mechanism clear; quoted reviewer evidence is retained and the artifact delivers its promise

## Example(s)
- <link to a real example / meta-article demonstrating this task>, 1–2 sentences on why it's relevant.
  (If none exists yet: "Example needed — run the Meta-Article Prompt after first real run.")

## Definitive article & links
- Hub: <short URL>
- Related: <sibling definitive articles / skills, in run order>
```

**Rules for guide authors:**
- The `name` slug is permanent (installs/bundles depend on it). Match the task slug.
- `category` must exactly match one name in `build/categories.json`; `stage` must be one of `Produce | Process | Post | Promote | —`. Do not create an alias because a WordPress category or tag is spelled differently—fix the taxonomy drift instead.
- Steps must mirror the task's real SOP — use the definitive article's documented process, Dennis's frameworks (GCT, MAA, the 4 P's, SEO Tree, entity-linking decision tree, Dollar a Day mechanics), and the task description. No invented tools or fabricated URLs — reference only the task's real definitive-article short URL and known LSS concepts.
- Every skill.md must carry a **Definition of done** checklist (the QA layer) and at least a placeholder **Example** so the meta-article loop has a slot to fill.
- For **gap** tasks (no article yet), set `definitive_article: GAP — to be written`, write the SOP from the description + method, and flag the missing hub.

## Importance (1–5 volume bar)
Every task carries an **importance** estimate, shown as a 1–5 bar on the dashboard. It is `max(frequency, revenue, gating)`, based on the declared method and role. These estimates help prioritize work; they do not measure observed run frequency or revenue:

- **Frequency** — does this run every factory cycle, weekly, monthly, once per client, or yearly?
- **Revenue** — ads, boosts, pixels, and conversion paths are 5. Publishing the asset ads will amplify is 4. Maintenance is 1–2.
- **Gating** — a small "get access" task is a **5** if skipping it blocks the chain (GSC, GTM, Meta pixel, Business Manager, Descript, WP author).

The scoring table lives in `build/factory.py`. Do not hand-edit bars on the dashboard.

## Factory chain
Tasks connect to the Content Factory through their real inputs and handoffs. A guide names the prerequisite output it actually needs and the task or owner that receives its result. The dashboard can suggest neighboring stations; catalog order alone does not establish a prerequisite. Setup and support tasks may serve several stages.

## Model routing
Name the lane: `script` | `local` | `any` | `judgment` | `computer`. Choose a worker with the tools, account access and ability that the actual step needs. One app may cover several steps; missing capability remains a specific handoff or setup need. Keep shared work in readable project files with its sources and state. Follow [Run the Content Factory on your available engine](https://local-service-spotlight.github.io/task-library/?task=run-content-factory-on-any-engine#task-run-content-factory-on-any-engine) and test the selected setup.

---

## Examples = meta-articles
"Lots of real examples" (Requirement 3) is satisfied by **meta-articles** — each documents one real run of the task via the Meta-Article Prompt and links back to the definitive article. A canonical task article, published skill.md and at least one relevant linked example/meta-article are minimum artifacts; acceptance checks and semantic review must also pass before a task is fully "Green". The canonical `/meta-article-prompt/` and `/internal-linking` hubs are the models to copy; their historical published-example totals come from the dated orbit inventory below, not an execution counter.

Meta-article strength is derived from `build/article-meta-orbits.json`; never type a count into an article or dashboard card. Each audited hub and candidate source preserves the public source URL, normalized hub URL, evidence method, date, counted decision, and reason. Hubs absent from that evidence file are **unknown**, never zero. `partial` counts render with a plus sign because they are a verified lower bound; `verified` counts may render as exact, including a source-backed zero.

The count bands measure documented example volume only—not execution frequency, accuracy, quality, traffic, freshness, or conversion:

- Level 0 — No verified examples: 0
- Level 1 — Emerging: 1–2
- Level 2 — Supported: 3–5
- Level 3 — Strong: 6–10
- Level 4 — Deep: 11+

Keep breadth separate from volume. `priorityCoverage` is the importance-weighted share of mapped task slugs that have at least one verified meta-article; it remains unknown when source records do not name the task slugs they prove.

---

## Every execution feeds the next one

Use [Keep the Task Library useful](MAINTAINING-THE-LIBRARY.md) to run this loop in small, verified batches and measure instruction quality separately from real execution success.

Write the meta article for every real execution. A meta article documents what actually happened in one run; a definitive task article is the reusable recipe. Link both ways through the exact task slug. The meta article identifies the starting state, recipe revision, actual inputs and decisions, output and check evidence, failures, lessons, next owner and handoff. Private or draft publication states remain explicit. Review a proposed lesson before changing the canonical recipe or runnable skill; the next real execution checks that revised method.

`build/task-executions.json` records unique executions under [EXECUTION-LEDGER.md](EXECUTION-LEDGER.md). It is additive to the existing registry, not a second task index. The public UI distinguishes recorded completed runs, failures and unknown history from dated meta-article volume. An untracked execution frequency is **unknown**, never zero. Revisions and derivative articles do not create runs. Internal checks and agent contributions stay part of the parent execution; a separately scoped and documented child execution may have its own ID with `parentExecutionId`, and never increments the parent task's count unless it actually executes that recipe independently.

The `before`/`after` dashboard station suggestions are generated neighbors, not source-verified prerequisites. Label actual prerequisite, input reference, companion, child and downstream links by their real role and condition. Do not expand every task under a referenced hub into a prerequisite list.

## Dated output proof

The dashboard and verification queue also show independently accepted recorded outputs and checked historical source jobs, derived from the existing ledger. These dated claims retain their named output scope, review dates and handoff limitations. Historical acceptance requires identity, output and acceptance pass; identity/output-only proof and handoff holds appear separately. Source jobs and recorded executions are distinct counts, deduplicated globally even when one job supports multiple tasks. These summaries do not change any full-verification gate or certify the current recipe, unassisted novice use, installation or scheduling. See [the execution schema](EXECUTION-LEDGER.md#read-dated-acceptance-beside-current-verification).

## Per-task verification queue

Use the generated [standard verification queue](https://local-service-spotlight.github.io/task-library/verification-queue.html) to choose the next review. Its JSON and CSV exports are generated from the same resolved source files, registry, article evidence and execution ledger as the dashboard. Do not hand-edit queue rows.

Each task keeps these checks separate: exact instruction revision reviewed, contributor-complete claim, article mapping, article catalog gate, exact-revision article semantic review, task-attributed example, recorded execution, accepted execution and new-user setup. Every check is `pass`, `unmet`, `hold` or `unknown`, with a reason. A task is fully verified only when every check passes. Never turn catalog readiness, a review hash, historical article volume or a completed-run label into a green overall result.

A review hash records which skill-file bytes were examined; it does not make every instruction requirement pass. The instruction gate also requires explicit verdicts for opening, recipe, links, evidence and handoff. A legacy review without those verdicts cannot supply them. Editing the maintained skill bytes expires that review. The canonical article has a separate revision and review trail; never compare its revision hash with the skill-file hash.

The execution ledger supports optional structured `acceptanceReviews`, described in [the execution schema](EXECUTION-LEDGER.md). A completed label alone cannot pass acceptance: the exact task and recipe revision, current instruction revision, independent reviewer, measured result, handoff evidence and a separate fresh source observation must agree. Missing evidence remains unknown, and a later failed or partial attempt cannot be hidden by an old passing review. Optional structured `setupReviews` now record the tested manual-guide route in that same ledger. A setup pass needs an unassisted novice-human attempt, exact package/member/onboarding and maintained instruction identities, independent file/input/access/result/handoff checks, a matching accepted result and a fresh recipe observation. A fresh-agent or assisted rehearsal remains narrower evidence, never an unassisted novice-human pass. Missing evidence stays unknown; observed failures and holds remain visible. Installation, scheduling and other apps are not certified by this manual-guide check. Keep private proof behind the existing allowlist; do not create a second run or setup registry.

Work down the queue in this order: recorded setup failures, explicit evidence holds and known gaps, importance-5 tasks, then the remaining unknown proof. For each selected task, re-resolve the maintained source, record the exact revisions reviewed, run the semantic checks that require judgment, and save only evidence that belongs to that task slug. A shared-hub example counts for one task only when the hub maps to that task alone or the audited source record names the matching task slug.


## Status legend (matches the dashboard)
- **Reported complete** — the contributor claims that the individual task's SOP/skill is complete and mapped; this task-level status does not by itself certify a shared article hub. A shared article is catalog-ready when every mapped task is reported complete and no reviewed hold remains. A visible Definitive marker also requires the positive exact-revision semantic review described above; catalog readiness alone cannot supply it.
- **Needs Work (Yellow)** — a page exists but misses ≥1 requirement, or has no skill.md / no example yet.
- **Gap (Red)** — no definitive article yet; skill.md is authored from the task definition and flags the missing hub.
