# Review of the NET-04 failures in the survey (13 Dec 2026)

Survey snapshot 2026-12-13 13:28 UTC: 120 listed networks, 12 fail a MUST check, 7 of
them fail NET-04 ("The network passes the reference runtime's validator"). Four of the
seven (AegisWeave, RxGuard Commons, AgenticFab, SVA) already failed NET-04 in the
6 Dec survey; three (FlightRights Desk, MailAuth Atlas, ShiftRelay) are new entries.
The survey was re-run after `runtime/` was synced to cognizant-ai-labs/agentic-web
8276d9c: no site changed score or findings.

Each network file was fetched and its tool references compared with the agents it
defines. The runtime refuses a network when `validateNetwork` reports errors
(`engine.js`: "failed validation"), so these are real load failures for a caller that
runs the reference runtime.

| Site | NET-04 errors | Cause |
|---|---|---|
| AegisWeave | 7 | 5 × `website_*` listed in `tools` without a toolbox agent; `nordic_compute`, `kyoto_studio` named only in `link_labels`, no `link_slots` |
| RxGuard Commons | 8 | 8 × `website_*` without a toolbox agent |
| AgenticFab | 6 | 6 × `website_*` without a toolbox agent |
| SVA Open Agentic Web Node | 4 | 4 × `website_*` without a toolbox agent (also MAN-06) |
| FlightRights Desk | 4 | 3 × `website_*` without a toolbox agent; `statute_desk` not defined |
| MailAuth Atlas | 6 | 6 agent names referenced by `postmaster_front` but not defined; no website tools involved |
| ShiftRelay | 1 | 1 × `website_*` without a toolbox agent |

## Website tools and toolbox agents

Since upstream commit 892bcb8 (5 Dec 2026), "Give each agent its own website actions",
a `website_<action>` entry in an agent's `tools` list is resolved by a toolbox agent in
the network file, `{"name": "website_<action>", "toolbox": "website_<action>"}`. The
build script adds it. A network that lists `website_*` names but has no toolbox agents
fails validation with "references missing tool 'website_…'".

Some sites still ship an older runtime whose validator ignores missing `website_*`
names. ShiftRelay's own `runtime/kernel.js` says so: "a website_* name, which the
runtime mounts from the site's manifest actions.agentTools". Such a site works on its
own page, but a caller that loads it with the current reference runtime gets the
validation error. AgentLint checks with the reference runtime, so NET-04 stands.

Fix for the publishers: rebuild the network with the current `build_network.mjs`, which
adds the toolbox agents, or add them by hand. Declare peer names in `link_slots`.

No change to AgentLint's NET-04 rule was needed.
