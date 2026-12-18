---
name: verify-agent-handoff
description: Help operators verify a specific agent handoff by separating post, pickup, reply, and task result.
category: Knowledge System Maintenance
stage: —
definitive_article: GAP — to be written
status: gap
---

# Verify an agent handoff

This guide helps a team verify an agent handoff without mistaking a posted message for completed work. It supports [coordinating agents with shared memory](coordinate-agents-with-shared-memory.md) by checking the sender, receiver, route, and evidence at each hop. This is a QA draft, not a deployment recipe. Its status is gap until the definitive article exists; full verification requires all Task Library Standard checks.

The path: establish scope → check for overlap → send one bounded challenge → observe each hop → record the result and unknowns.

For scheduled runs, see [Configure and verify a recurring agent job](configure-and-verify-recurring-agent-job.md). For transport and pickup background, see [The Agent Bus](https://dennisyu.com/how-agents-run-the-company/the-agent-bus/).

**Use this when** an authorized team needs to verify a specific sender-to-receiver route without disturbing existing work.

## Inputs

Named sender and receiver seats, permitted route, scope of the test, an observation deadline, and an agreed record location. Use a unique non-sensitive marker, not a credential or private message.

Relevant current route documentation, pending-test records, sender and receiver evidence sources, and the authority to read them. This guide grants no access or standing permission.

## Steps

1. Identify the route and exact seats, including host, account, session, and intended unattended or attended mode. Record the known state and evidence date. Check current claims and pending challenges first; do not duplicate, re-wake, or interfere with an active assignment.

2. Define one bounded, harmless, read-only challenge with no side effects, an acceptance test, expiry/deadline, check owner, allowed observation schedule, and escalation route under the existing protocol. Record these and obtain authorization for the communication before sending. If access is missing, record blocked; handle access separately before a new test. Do not put secrets or unrelated work in the message. Respect polling restrictions.

3. Send once on the existing permitted lane. Read back the message at its destination and record the marker, route, source link, and actual UTC time. A sender's readback proves only that the record was posted. If the send times out or readback fails, record the send state as unknown, search the permitted destination for the marker, and escalate under the protocol; do not resend.

4. Without manually prompting the receiver, inspect permitted evidence for each required hop: transport run and matched record, starter or session, receiver's same-marker receipt, and reply. Record source, timestamp and evidence linking execution to the named seat, such as a matching session or run ID. A copied record or shared account name alone does not prove pickup or seat identity; mark identity unknown if it cannot be independently attributed. For an unattended claim, record evidence of the trigger and firing time linked to that run and absence of a manual prompt; otherwise mark unattended status unknown. A marker echo alone does not prove the requested result.

5. Check the receiver's separate result against the acceptance test. A receipt or reply is not task completion. Pass only the named route and mode when every required hop is evidenced and the attributable result meets the test by the deadline. Record blocked, failed, pending, and unknown separately; missing evidence is not a pass, and absence of a reply alone does not establish where the chain failed.

6. At the agreed deadline, make one read-only check and record the as-of outcome. The test expires then; preserve pending work and escalate under the existing protocol rather than silently rerunning, cancelling, creating a new schedule or credential, or waking the receiver. Record a late reply as a separate dated observation, not an on-time pass.

7. Save a dated run record with execution ID, exact task and recipe revision (or its GAP), evidence links, observations, gaps, reviewer, and next owner. Record a real run and link its meta article in the existing [execution ledger](../../EXECUTION-LEDGER.md) under the standard; hop labels such as pending and unknown are observations, not ledger status values. Keep private payloads and credentials out of public records. Have a second authorized reviewer check source evidence and the claimed outcome. Hand the checked record, evidence links, and remaining gaps to the named route owner or designated operations function for a remedy, escalation, or next test. Record the recipient and next decision. This is a cross-cutting operations check, not a Content Factory stage.

## Definition of done (QA checklist)

- [ ] Exact sender, receiver, route, mode, marker, acceptance test, deadline, owner, and escalation are recorded.
- [ ] Every claimed hop has a source and timestamp; missing evidence is unknown, not inferred.
- [ ] Any same-marker response is attributed to the intended seat only with independent evidence; no reply or unknown seat is recorded explicitly. Attended checks are not called unattended.
- [ ] The separate result is checked against the acceptance test or explicitly pending, blocked, failed, or unknown.
- [ ] Existing work was preserved; no duplicate wake, secret, or unauthorized change was introduced.
- [ ] A dated real run, meta article, and independent exact-instruction review are linked; the standard's other verification checks are assessed separately before promotion.
- [ ] Before promotion, the definitive article and relevant sibling skills link back to this skill; published content follows the [Article Guidelines](https://localservicespotlight.com/article-guidelines/).

## Example(s)

Fictional teaching example, not evidence of a completed run: a sender posts marker BLUE-42 and reads it back. The transport records a copy of the message, but no receiver receipt appears by the deadline. Mark the post and copied record observed; pickup and reply unknown. Do not call this a pass or diagnose a failed starter without evidence.

Example needed: document a real, sanitized run and its proof after the first eligible run; this fictional example is not that record.

## Definitive article & links

- Hub: Exact task recipe: GAP - to be documented and linked before promotion. The draft steps above have not yet been reconciled with a definitive recipe.
- Related: [Coordinate agents with shared memory](coordinate-agents-with-shared-memory.md).

Background only: [The Agent Bus](https://dennisyu.com/how-agents-run-the-company/the-agent-bus/) describes related transport and pickup distinctions; it is not the definitive recipe for this task.

## References and open work

The linked Agent Bus chapter is background on delivery and pickup, not a complete verification recipe. Create and link the exact-task definitive article, reconcile this draft with it, and document a sanitized, independently checked real run with dated evidence. Assess the remaining standard checks separately before promotion. Related skill: [coordinate agents with shared memory](coordinate-agents-with-shared-memory.md).
