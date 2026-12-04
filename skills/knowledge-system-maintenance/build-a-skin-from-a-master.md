---
name: build-a-skin-from-a-master
description: Turn one approved master guide into a version for a specific client, group or industry without changing the method underneath.
category: Knowledge System Maintenance
stage: —
definitive_article: GAP — to be written
status: needs-work
---

# Build a skin from a master

A skin is a copy of one master guide dressed for a specific reader: a client, a group or an industry. This recipe helps you change the name, examples, proof and call to action while the method, safety checks and definition of done stay exactly as the master has them. Start here when someone asks for "our guide, but for them."

**The path:** SCAN → AIM → MAP → INSTALL → RUN

**Use this when** a named master version exists, a person asked for a skin for a named audience, and the release audience and approver are known or can be named.

## What a skin may change, and what it may never change

| Keep exactly as the master has it | Replace for the skin |
|---|---|
| The operating method and its order (Produce → Process → Post → Promote; setup sequence SCAN → AIM → MAP → INSTALL → RUN) | Organization name, approved logo, colors, typography |
| Do → Verify → Receipt and the definition of done | Reader name and skill level |
| One authority per record | ICP (ideal customer profile), buy box, offer, desired first outcome |
| Least privilege, human gates, secret handling | Approved systems, owners, reviewers and local escalation path |
| Source hierarchy and explicit UNKNOWN | Approved client or group proof and public source URLs |
| Coordinator, bounded specialists, independent QA | Role names and examples that fit the organization |
| GCT, Topic Wheel, Money Tree, Content Factory, MAA | Industry vocabulary, jurisdiction and privacy notes, CTA and destination |
| Master source register and changelog | Skin source register, verified-at dates and release notes |

Removing a chapter this reader does not need is part of skinning (AIM step). Removing a safety gate is not allowed; in our team's words, that is a fork, "a new master that nobody has agreed to maintain."

## Inputs

- The parent master: its name and version (for example MASTER-2026.7), its permanent internal link and the date you retrieved it.
- The skin intake worksheet, all 15 fields answered or marked UNKNOWN with an owner (see below). Never put passwords, tokens, recovery codes, private cookies or unapproved personal data in it.
- Approved brand assets, real proof and real photos, each with its source and permission.
- The named person who approves the exact audience and file for external release.
- Access to the skin folder. Optional house tool: our document congruency check, which compares a skin against its master (not part of Appendix D).

### Skin intake worksheet (15 fields)

| Field | Required answer |
|---|---|
| Skin name | [Organization or group] — AI Implementation Guide |
| Parent master | Master name and version, permanent link, retrieval date |
| Audience | Role, baseline knowledge, device constraints, language, accessibility needs |
| ICP / buy box | Exact person or organization the implementation should help win or serve |
| First outcome | One observable business result and its source-system measure |
| Approved proof | Claim, source URL or record, owner, date, permission, honest boundary |
| Systems of record | Roster, project decisions, files, CRM, content, analytics, schedules |
| Runtime lane | GrokBot/Cursor, Codex, Claude, or a named combination with reasons |
| Owners | Executive owner, implementation owner, source owner, reviewer, escalation owner |
| Authority ceiling | What agents may read, analyze, draft, write internally, or never do unattended |
| Privacy / legal | Jurisdiction, regulated data, retention, consent, disclosure and accessibility constraints |
| Brand tokens | Approved logo path, primary and secondary colors, fonts, image style, alt-text rule |
| Local examples | Real people, services, locations, screenshots, workflows and their permission state |
| CTA | Exact next action, destination URL or system, owner and tracking definition |
| Dynamic facts | Product step, source URL, verified-at date and recheck owner |

### Skin folder and card

```
skins/<organization-slug>/
  README.md      # owner, audience, parent master, release state
  skin.yml       # approved substitution fields; no secrets
  sources.md     # public/internal source register and permissions
  decisions.md   # accepted deviations and reviewer
  assets/        # approved logos, photos, screenshots, diagrams
  outputs/       # released DOCX/PDF/web editions
  qa/            # link, render, accessibility, claim and receipt evidence
```

The skin README points back to the master. The master never points to a skin as if that skin controls the method.

```yaml
skin_name: ""
parent_master: "MASTER-2026.7"
parent_source_url: ""
icp_buy_box: ""
first_outcome: ""
runtime_lane: ""
executive_owner: ""
implementation_owner: ""
reviewer: ""
authority_ceiling: ""
brand:
  primary_color: ""
  secondary_color: ""
  font: ""
  logo_source: ""
cta:
  text: ""
  destination: ""
dynamic_facts_verified_at: ""
```

If the skin includes audit delivery, keep the three-layer skinning structure and add the audit and scoring profile. Branding does not define a new exam.

| Profile field | Required value |
|---|---|
| Exam | Approved rubric ID/version, source, approver, comparison policy |
| Eligibility | Absence, unavailable-measurement, applicability, benchmark rules |
| Scope | Cohort, destinations, volume, operating period, resource/retry limits, authority |
| Ownership | Function, operator/agent, backup, reviewer, publisher, client contact |
| Record | Existing queue, stable subject ID, authoritative evidence/input location and revision |
| Completion | Destination checks, closure route, in-scope regeneration check |

An audit assesses the subject against the exam. A fix corrects inputs, identity, evidence, calculations or output against that approved exam. A build implements a recommended improvement. A recommendation is not permission to build.

## Steps

Each step names its lane. The agent that checks is never the agent that did the work.

1. **SCAN — read the source.** Read the permanent master and its skinning kit (Appendix D) at the named version. *Lane: any agent; coordinator assigns.* Expected result: the parent master version and link are recorded in the skin README.
2. **SCAN — sort what you were given.** Inventory the audience, sources, proof, systems, owners, brand assets and restrictions. Label each source: PUBLIC (safe for any reader and supported by a public source), CLIENT/GROUP (approved for the named organization; remove before another skin), INTERNAL (never exported) or UNKNOWN. *Lane: script for the inventory, coordinator for the labels.* Expected result: `sources.md` with every item labeled.
3. **AIM and MAP — fill the worksheet before drafting.** Name the first outcome, ICP or buy box, CTA and success measure. Remove chapters that do not help this reader reach that outcome; never remove a safety gate. Map each skin field to one source and one owner. If two sources conflict, stop and resolve which one is the authority before writing. *Lane: coordinator; the partner supplies proof, photos and permission.* Expected result: `skin.yml` and the 15-field worksheet complete, blanks marked UNKNOWN with an owner.
4. **INSTALL — replace only the approved fields.** Copy the approved master into the skin workspace. Apply only the field substitutions and the accepted deviations in `decisions.md`. Keep citations, safety gates, Do → Verify → Receipt and human authority. Update verified-at dates and keep source links. *Lane: bulk drafting model plus scripts.* Expected result: a draft skin that differs from the master only in skin fields.
5. **INSTALL — use only real, approved proof and imagery.** Do not invent people, locations, offers, results, access or platform behavior. Per our team's reading of the master's visual standard, a skin may change which photos it uses but not drop photos entirely. *Lane: drafting model; a judgment model checks every claim.* Expected result: every claim traces to `sources.md` with a permission state.
6. **INSTALL — strip INTERNAL material.** Remove every block labeled INTERNAL from the release. CLIENT/GROUP material is removed before the same source is reused for another skin. *Lane: script.* Expected result: the release contains no INTERNAL label or content.
7. **RUN — render and inspect everything.** Render the DOCX, PDF or web edition. Check every page and link, accessibility, claims and permissions, and obtain the named review. Save the evidence in `qa/`. Optionally run our house congruency check against the parent master. *Lane: a different agent from the one that drafted; judgment model for claims.* Expected result: the release card below filled with evidence.
8. **RUN — publish only with named authorization.** Release only when the named human approves the exact audience and the exact file. *Lane: human approval; the guarded publishing route does the release.* Expected result: the approval is saved as Authority evidence in `qa/` (who approved, which audience, which file).
9. **RUN — reopen and leave the receipt.** Open the result where it landed, verify it, and record the receipt in the owning project with the next owner. *Lane: coordinator.* If you release a PDF, it is a snapshot of a named source edition; label archived copies "snapshot — edit the source" and keep the editable source as the only master. Expected result: a Verified line with a link anyone on the team can open.

## Definition of done (QA checklist)

The skin is done when the eleven release-card checks from the master pass with evidence saved in `qa/` (the last two lines are Task Library house checks):

- [ ] **Parentage:** parent master version and permanent link appear in the internal README.
- [ ] **Completeness:** all required skin fields are answered or have an UNKNOWN owner.
- [ ] **Claims:** every public claim has a checkable source and matches what the source supports.
- [ ] **Privacy:** no secrets, private project or email URLs, client-confidential data or unapproved identities leaked.
- [ ] **Brand:** logo, imagery, colors, names, locations and alt text are approved and consistent.
- [ ] **Product drift:** install, UI, plan and model claims have official links and verified-at dates.
- [ ] **Links:** no orphan media; hub, article, video, CTA and related assets link to each other where appropriate.
- [ ] **Render:** every page and viewport is legible with no clipping, overflow or broken figures.
- [ ] **Accessibility:** headings, tables, alt text, contrast and reading order are checked.
- [ ] **Authority:** a named human approved the exact audience and artifact for external release.
- [ ] **Receipt:** the final file or page is reopened from the destination and linked in the owning project record.
- [ ] Linked back to the definitive article and relevant siblings.
- [ ] Complies with [Article Guidelines](https://localservicespotlight.com/article-guidelines/) for any published content.

## Versions and updates

Name accepted master releases MASTER-YYYY.N and skins <organization>-SKIN-YYYY.N. A reusable improvement goes into the master once, with its source and review, then flows into the skins that need it. A local exception stays in that skin's profile until it is accepted as a shared rule. Our team also treats a master update as not silently upgrading existing skins: each keeps its pinned parent until its own adoption decision.

## Failure modes to watch

- Skipping the intake worksheet, so audience, proof and owners are never written down.
- Shipping a skin with no images (our team reads the master's visual standard as requiring photos).
- A skin that does not name its parent master, so nobody can check it against the method.
- Releasing without a recorded, named approval of the exact audience and file.

## Example(s)

Example needed. The first planned dry run of this recipe is an industry skin for dumpster rental. Run the [Meta-Article Prompt](https://blitzmetrics.com/meta-article-prompt/) after it and link the meta article here.

## Handoff and Content Factory context

This work supports the [Content Factory](https://localservicespotlight.com/content-factory/): Produce → Process → Post → Promote. A skin does not create new content stages; it reuses the master's method for a new reader. The released skin hands off to whoever promotes it to that audience, and changes to the method go back to the master's owner, never into one skin.

## Run with an agent

Paste this assignment to an agent together with the real Inputs above:

> Create a client or group skin from the named master. Do not rewrite the operating method. 1. Read the permanent master and this skinning kit. 2. Inventory supplied sources and classify each PUBLIC, CLIENT/GROUP, INTERNAL or UNKNOWN. 3. Complete the skin intake worksheet before drafting. 4. Replace only approved skin fields; preserve citations, safety gates, Do → Verify → Receipt and human authority. 5. Use real approved proof and imagery. Do not invent people, locations, offers, results, access or platform behavior. 6. Exclude INTERNAL blocks from the release. 7. Render and inspect the entire artifact, check links and accessibility, and save QA evidence. 8. Publish only when the named human authorizes the exact audience and artifact. 9. Reopen the destination, verify the result, and leave the owning-system receipt with the next owner.

Check its work against the release card. Loading this recipe does not prove access, approval or a completed skin.

## Record the real execution

Open the run record when the work starts. Keep the exact recipe revision, one execution ID, source evidence and actual state. Write a [meta article, the record of one run](https://blitzmetrics.com/meta-article-prompt/) with decisions, results, checks, failures and next owner, and link it to this task. A blocked run stays open with its dependency and next owner.

## Definitive article & links

- Hub: GAP — to be written. The method source is the internal master guide, Appendix D (Client and Group Skinning Kit).
- [Push from master to the verticals](https://blitzmetrics.com/push-from-master-to-the-verticals/)
- [This task in the Task Library](https://local-service-spotlight.github.io/task-library/?task=build-a-skin-from-a-master#task-build-a-skin-from-a-master)
- Related: [Write a meta article documenting a task execution](https://local-service-spotlight.github.io/task-library/?task=write-meta-article-documenting-agent-work#task-write-meta-article-documenting-agent-work)
- [Article Guidelines](https://localservicespotlight.com/article-guidelines/)

## Review and evidence still needed

Status is `needs-work`. The steps and release card follow the master's Appendix D at version MASTER-2026.7. No skin has yet been built with this recipe, and the definitive public article is still to be written.
