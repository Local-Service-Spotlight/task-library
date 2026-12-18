---
name: verify-agent-handoff
description: Distinguish a send, wake, receipt, reply, and task result.
category: Knowledge System Maintenance
stage: —
definitive_article: https://dennisyu.com/how-agents-run-the-company/the-agent-bus/
status: needs-work
---

# Verify an agent handoff

Draft for QA, not a validated live run or a deployment recipe. A sent message, a transport mirror, a receiver pickup, a reply, and a completed task are different claims. Do not promote this skill until a real run and independent review are linked.

The path: establish scope → check for overlap → send one bounded challenge → observe each hop → record the result and unknowns.

Start when: an authorized team needs to verify a specific sender-to-receiver route without disturbing existing work.

## Inputs

Named sender and receiver seats, permitted route, scope of the test, an observation deadline, and an agreed record location. Use a unique non-sensitive marker, not a credential or private message.

Relevant current route documentation, pending-test records, sender and receiver evidence sources, and the authority to read them. This guide grants no access or standing permission.

## Steps

1. Identify the route and exact seats, including host, account, session, and intended unattended or attended mode. Record the known state and evidence date. Check current claims and pending challenges first; do not duplicate, re-wake, or interfere with an active assignment.

2. Define one bounded challenge and a deadline. Obtain authorization fo the specific communication and any required access changes. Do not put secrets or unrelated work in the message. Respect the team's polling and escalation rules.

3. Send once on the existing permitted lane. Read back the message at its destination and record the marker, route, source link, and actual UTC time. A sender's readback proves only that the record was posted.

4. Without manually prompting the receiver, inspect the permitted evidence for each hop: transport run and matched record, starter or session, receiver's same-marker receipt, and reply. Record source, timestamp, seat evidence, and whether the receiver was unattended. A mirror or shared account alone does not prove pickup or seat identity.

5. Check the receiver's separate result against the acceptance test. A receipt or reply is not task completion. Record blocked, failed, pending, and unknown separately; absence of a reply alone does not establish where the chain failed.

6. At the agreed deadline, make one read-only check and record the outcome. Preserve pending work. Escalate according to the existing protocol, rather than silently rerunning or creating a new schedule, credential, or wake.

7. Save a dated run record with links, observations, gaps, reviewer, and next owner. Keep private payloads and credentials out of public records. Have a second authorized reviewer check source evidence and the claimed outcome.

## Definition of done (QA checklist)

- Exact route, sender, receiver, mode, deadline, and unique marker are recorded.
- A source and timestamp support each claimed hop; missing evidence is labeled unknown, not inferred from a send or mirror.
- A same-marker response is attributed to the intended seat with enough independent evidence; attended checks are not called unattended.
- A separate result is checked against the acceptance test, or remains pending or blocked.
- No existing pending task was disturbed; no duplicate wake, secret, or unauthorized change was introduced.
- A real run record and independent review are linked before this skill is promoted beyond needs-work.

## Example

Fictional teaching example, not evidence of a completed run: a sender posts marker BLUE-42 and reads it back. The transport records a mirror, but no receiver receipt appears by the deadline. Mark the post and mirror observed; pickup and reply unknown. Do not call this a pass or diagnose a failed starter without evidence.

## References and open work

The linked Agent Bus chapter is background on the distinction between delivery and pickup, not yet a complete verification recipe. Add a sanitized, independently checked real run and update the definitive article with dated evidence before promoting this draft. Related skill: coordinate-agents-with-shared-memory.
