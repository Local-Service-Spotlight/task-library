---
name: verify-agent-handoff
description: Help operators verify a specific agent handoff by separating post, pickup, reply, and task result.
category: Knowledge System Maintenance
stage: —
definitive_article: GAP — to be written
status: needs-work
---

# Verify an agent handoff

This guide helps a team check whether one agent can hand work to another. First, name the sender, receiver, and route; then check what happened at each hop. This is a draft for QA, not a deployment recipe. Keep it in needs-work until a real run and independent review are linked.

The path: establish scope → check for overlap → send one bounded challenge → observe each hop → record the result and unknowns.

Related coordination: [Coordinate agents with shared memory](coordinate-agents-with-shared-memory.md). For transport and pickup background, see [The Agent Bus](https://dennisyu.com/how-agents-run-the-company/the-agent-bus/).

**Use this when** an authorized team needs to verify a specific sender-to-receiver route without disturbing existing work.

## Inputs

Named sender and receiver seats, permitted route, scope of the test, an observation deadline, and an agreed record location. Use a unique non-sensitive marker, not a credential or private message.

Relevant current route documentation, pending-test records, sender and receiver evidence sources, and the authority to read them. This guide grants no access or standing permission.

## Steps

1. Identify the route and exact seats, including host, account, session, and intended unattended or attended mode. Record the known state and evidence date. Check current claims and pending challenges first; do not duplicate, re-wake, or interfere with an active assignment.

2. Define one bounded challenge, acceptance test, deadline, check owner, and escalation route under the existing protocol. Obtain authorization for the communication and any required access changes. Record these before sending; do not put secrets or unrelated work in the message. Respect polling restrictions.

3. Send once on the existing permitted lane. Read back the message at its destination and record the marker, route, source link, and actual UTC time. A sender's readback proves only that the record was posted.

4. Without manually prompting the receiver, inspect the permitted evidence for each hop: transport run and matched record, starter or session, receiver's same-marker receipt, and reply. Record source, timestamp, seat evidence, and whether the receiver was unattended. A mirror or shared account alone does not prove pickup or seat identity. Attribute a response to a seat only when independent evidence links execution to that seat; otherwise mark seat identity unknown.

5. Check the receiver's separate result against the acceptance test. A receipt or reply is not task completion. Record blocked, failed, pending, and unknown separately; absence of a reply alone does not establish where the chain failed.

6. At the agreed deadline, make one read-only check and record the outcome. Preserve pending work. Escalate according to the existing protocol, rather than silently rerunning or creating a new schedule, credential, or wake.

7. Save a dated run record with links, observations, gaps, reviewer, and next owner. Keep private payloads and credentials out of public records. Have a second authorized reviewer check source evidence and the claimed outcome. Hand the checked record, evidence links, and remaining gaps to the named route owner or designated operations function for a remedy, escalation, or next test. Record the recipient and next decision. This is a cross-cutting operations check, not a Content Factory stage.

## Definition of done (QA checklist)

- [ ] Exact sender, receiver, route, mode, marker, acceptance test, deadline, owner, and escalation are recorded.
- [ ] Every claimed hop has a source and timestamp; missing evidence is unknown, not inferred.
- [ ] Any same-marker response is attributed to the intended seat only with independent evidence; no reply or unknown seat is recorded explicitly. Attended checks are not called unattended.
- [ ] The separate result is checked against the acceptance test or explicitly pending, blocked, failed, or unknown.
- [ ] Existing work was preserved; no duplicate wake, secret, or unauthorized change was introduced.
- [ ] A dated real run and independent authorized review are linked before promotion beyond needs-work.
- [ ] Before promotion, the definitive article and relevant sibling skills link back to this skill; published content follows the [Article Guidelines](https://localservicespotlight.com/article-guidelines/).

## Example(s)

Fictional teaching example, not evidence of a completed run: a sender posts marker BLUE-42 and reads it back. The transport records a mirror, but no receiver receipt appears by the deadline. Mark the post and mirror observed; pickup and reply unknown. Do not call this a pass or diagnose a failed starter without evidence.

Example needed: document a real, sanitized run and its proof after the first eligible run; this fictional example is not that record.

## Definitive article & links

- Hub: Exact task recipe: GAP - to be documented and linked before promotion. The draft steps above have not yet been reconciled with a definitive recipe.
- Related: [Coordinate agents with shared memory](coordinate-agents-with-shared-memory.md).

Background only: [The Agent Bus](https://dennisyu.com/how-agents-run-the-company/the-agent-bus/) describes related transport and pickup distinctions; it is not the definitive recipe for this task.

## References and open work

The linked Agent Bus chapter is background on the distinction between delivery and pickup, not yet a complete verification recipe. Add a sanitized, independently checked real run and update the definitive article with dated evidence before promoting this draft. Related skill: [coordinate-agents-with-shared-memory](coordinate-agents-with-shared-memory.md).
