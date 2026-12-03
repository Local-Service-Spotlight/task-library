---
name: check-all-cta-buttons-lead-to-correct-destinations
description: "Check that each button does what its words say. Find wrong links before a customer gets stuck."
category: Website QA Audit
stage: —
definitive_article: /website-qa-audit
status: needs-work
---

# Check all CTA buttons lead to correct destinations

Read the button out loud. If it says “See prices,” can you see a price after you tap it? In a [website check](https://blitzmetrics.com/website-qa-audit/), follow the visitor all the way to the promised result.

**The path:** Read the promise → Try the button → Check the result → Verify any delivery

**Use this when** you launch a page or change a link, form or menu. A call to action (CTA) asks someone to take a next step.

## Inputs
- The exact pages and button inventory, including menus, sticky bars, forms and mobile-only versions.
- The intended destination or action for each button, plus the correct public phone/email details where applicable.
- Desktop and phone browser views, supported page-edit access, and the existing scope for repairs and any real submissions.
- A designated test receiver and authorized test details only when a form, booking or other submitted action is part of the job.

## First-run prompt

> Start from the supplied pages. Write down what each button promises. Test each path on phone and desktop, including the menu and sticky bar. Compare what you can use with the visible copy, structured data and sharing text. Keep any submission within the agreed test scope. Report navigation, submission and receipt separately. Save the evidence and next owner against the existing page record.

## Steps

1. List each button by page, location and visible wording. Write the result a visitor should get before you click. For example, these four claims need different checks.
   - **See prices.** Can you read the published ranges and tell which work they cover? Record the relevant row.
   - **Calculate my price.** Where the tool permits a harmless preview, try two inputs with different known answers. Compare each result with the stated pricing rule. A fixed table alone fails this promise.
   - **Request a visit.** Can you reach and use the request form or booking control? Record whether it asks for a preferred time or actually confirms an appointment.
   - **Request received.** For an authorized test, match a private test reference and time to the record the intended team received. A thank-you screen alone leaves receipt unverified.
2. Inspect the target. Follow links through redirects to their final address. For a jump on the same page, check the named section. A button can also open a dialog or run a calculation without changing the address.
3. Start from the actual menu, page body and sticky bar in turn. Open each safe path and check what you can see and reach. Can you close the menu or dialog, read the heading and focus the first field? Watch for a fixed header covering the target or a reload that could clear a partly filled form.
4. Read the nearby copy and visible questions and answers. Compare them with any FAQ schema (the answers a machine can read), page description, share title and share description. Flag old promises wherever they survive. If a sharing service still shows an older preview, record that separately from what the page publishes.
5. Check phone and email destinations against the intended receiver. Inspect the phone number or email address without placing a call or sending a message just to test the link.
6. For a form, booking, gated download, checkout or other action that changes a record, follow the agreed test scope. Stop before any action outside it. If a test is authorized, use the designated test details and verify the result with the receiver. Keep personal data out of shared screenshots.
7. Repeat on desktop (1440×860) and phone (390×844). Use the controls a visitor sees at each size. Check the accessible name, keyboard focus and touch target. Test each distinct mobile route, even when it points to the same address.
8. Fix authorized issues in the maintained source. Preserve the previous version and working paths. After release, repeat the failed journey and its working alternatives on the ordinary signed-out page. Save preview and live results separately.
9. Log the label, starting page, device, expected result, final destination, observed result and dated evidence for each path. Mark navigation, submission and receipt separately as passed, failed, untested or inapplicable. Give each unresolved item to a named owner.

## Definition of done (QA checklist)

- [ ] Each button delivered its stated next step on both screens, or the record identifies the exact failure and owner.
- [ ] Menus, banners and sticky controls left the destination readable and usable. Each calculation we marked as working matched the expected results.
- [ ] The visible offer, FAQ, structured answers and sharing text agree, or the conflicting source is recorded.
- [ ] Each claimed call, delivery, appointment or transaction has its own evidence. Tests outside scope remain untested.
- [ ] Every repair marked live passed a signed-out repeat check. The page owner has the evidence and any remaining work.

## Example(s)

**What we found on December 2, 2026.** On a contractor’s site we could read four price ranges and request a visit. The FAQ and sharing text still suggested an instant estimate. We found no way to enter project details and get a calculated price.

In our first private preview, the phone menu sent us to the right part of the page. The menu stayed open over the form. The browser showed that a tap at the top of the form would still hit the menu.

We kept the menu’s full-page link so the menu closed. The separate button at the bottom of the phone screen jumped straight to the form. We checked both routes again in the phone layout and tested the revised wording and links in the desktop layout. The preview passed. The publisher still had to release the repair and repeat the checks. We sent no request, so delivery stayed untested.

**Practice with a fictional bike shop.** “Get a repair quote” opens the form. “Call the shop” has the wrong number. “See our work” jumps to a visible gallery. Record two working paths, one wrong target and an untested delivery. No customer action is needed for this exercise.

## Handoff and Content Factory context

Use the [SEO Tree](https://blitzmetrics.com/seo-tree/) to trace the path from the guide a visitor reads to the service or offer they choose. On the existing [Asset Tracker](https://blitzmetrics.com/the-asset-tracker/) entry, link the starting page, the intended destination and the private test record. Keep the same record through the repair and live recheck.

Give the page editor the exact wording or control to fix and the publisher the paths to repeat. For an email signup, continue with [Verify the opt-in form](https://local-service-spotlight.github.io/task-library/?task=verify-email-opt-in-form-exists-and-works#task-verify-email-opt-in-form-exists-and-works). The receiving team confirms any authorized test delivery.

This is a supporting quality check for the [Content Factory](https://localservicespotlight.com/content-factory/). Produce gathers real source material; Process makes useful assets; Post places and checks them; Promote distributes suitable work within its own scope. This check does not automatically execute all four stages. Use the actual next step above; catalog neighbors are not prerequisites.

## When this runs

Run before launch and after a relevant button, form or destination change. This guide does not schedule calls, messages or repeat submissions.

## First-run setup and continuity

Open the supplied task file and its linked source. Verify the project’s real inputs, account, access and output folder before work. This Markdown file is a guide; it does not install an app, connect an account, supply a subscription or create a schedule. Carry out work already authorized; do not ask for the same approval again. Keep any unsupplied destination or new action outside that scope clearly pending.

Save source IDs, versions, decisions, checked outputs and next owner in the project tracker. Before a retry, check the saved state and other workers’ changes. A model name does not guarantee memory or a running timer. Repeated work needs an actual configured trigger and durable state; one-off work can be started by the prompt above.

Keep agent media muted with volume zero before playback. If mute cannot be verified, use captions, metadata or still frames. State the limit: silent visual checks do not prove spoken-word accuracy or audio quality. Do not start sound through the user’s speakers unless explicitly asked.

## Write up the real run

For every actual attempt, [write its meta article](https://blitzmetrics.com/meta-article-prompt/) with this recipe and revision, trigger, steps performed, output evidence, measured result, gaps and next owner. Failed, blocked and partial attempts also get a written record. A draft can satisfy writing; publishing it follows the existing job scope.

Keep one stable execution ID across retries and edits. A separately scoped child task may have its own ID linked to its parent. Writing the parent’s meta record is part of that run, not an endless new chain. The [recipe and meta-article guide](https://localservicespotlight.com/meta-articles/) explains this distinction. Teaching examples are not real executions and must not enter the run count.

## Definitive article & links

- Canonical article: https://blitzmetrics.com/website-qa-audit
- Exact task: [Check all CTA buttons lead to correct destinations](https://local-service-spotlight.github.io/task-library/?task=check-all-cta-buttons-lead-to-correct-destinations#task-check-all-cta-buttons-lead-to-correct-destinations)
- Writing standard: [Article Guidelines](https://localservicespotlight.com/article-guidelines/)
- [Website QA Audit](https://blitzmetrics.com/website-qa-audit/)

## Review and evidence still needed

The guide keeps its contributor status. The contractor example records a page check and a private preview. The bike shop exercise is fictional. Neither establishes delivery on another job.
- The intended action map, actual receiver and authorized submission scope must come from the site’s project.
