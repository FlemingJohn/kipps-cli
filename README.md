# kipps-cli

A terminal tool for building and running Kipps.AI agents as code, instead of clicking through the dashboard.

> Status: concept proposal to share with the Kipps team. Nothing is integrated or built yet. This document describes the idea, how it would look, and the stack it would use, based on real friction from building the Repairo hackathon project on Kipps.

## Why this exists

Building the Repairo hackathon project showed one clear gap: almost everything on Kipps is dashboard-only and manual.

- The 6 WhatsApp templates were created one by one, by hand.
- The knowledge base was uploaded and trained by hand.
- Agent instructions were pasted by hand.
- Each agent function (report_issue, booking, rating) was added by hand, field by field.
- Testing the agent meant messaging it from a second phone and watching.
- When something failed, there was no log to tail, only the web inbox.

None of this is reusable, reviewable, or scriptable. Redoing it for a second agent means the same hours of clicking. kipps-cli turns that work into files and commands.

## Problems the manual flow actually caused

These are real incidents from the Repairo build, not hypotheticals. Each is something a CLI or TUI would have caught or prevented.

| What happened | Why it hurt | What kipps-cli does instead |
|---|---|---|
| Created 6 WhatsApp templates by hand, one screen each | Slow, error-prone, not reusable on a new account | `kipps template apply ./templates/` pushes all 6, then `sync` |
| Knowledge base: converted CSV to Markdown by hand, uploaded and trained in the UI | CSV was silently unsupported; found out by trial | `kipps kb push` validates the format, then uploads and trains |
| Agent functions added one by one, header and every attribute typed in | A single wrong field means a silent 401 at runtime | Functions are files, validated locally before apply |
| Agent went silent and gave no error; three separate causes | Each was a hidden dashboard toggle or quota, invisible in the UI | See below — this is the biggest one |
| Meta Flow forms rejected with error 139000 | Hours spent before learning the account was not verified | `kipps diff` / `apply` would surface the block up front |
| Tappable button nodes looked available but never ran | No docs said the engine skips them; found only by probing the validator | The CLI only applies node types the engine accepts, and warns on the rest |
| No way to see what the agent was doing | Debugging meant messaging from a second phone and guessing | `kipps trace tail` and the TUI Chat pane |

### The silent-agent incident, in detail

The agent stopped replying and showed no error anywhere. Finding the cause took three rounds of probing the API by hand:

1. The account had automatic replies turned off (a dashboard toggle).
2. No model or API key was set on the agent.
3. The Gemini key had hit its free-tier daily quota (HTTP 429), which only showed up when I called Gemini directly.

None of these surfaced in the dashboard. A developer with no API access would have been stuck. `kipps doctor` would check all three in one command (auto-reply on, model and key present, provider quota healthy) and print exactly which one is failing.

## What it is, in one line

`kipps-cli` is to the Kipps dashboard what `kubectl` + `k9s` are to a cloud console: a declarative CLI for applying resources from files, plus a keyboard-driven TUI for browsing and watching what is running.

## How it is different from the dashboard

| Dashboard | kipps-cli |
|---|---|
| Click each screen, no history | Resources live in files, in git, with diff and rollback |
| One template at a time | `kipps template apply ./templates/` pushes all of them, then syncs Meta |
| Manual, not repeatable | One command rebuilds a whole agent on a new account |
| Can't run in CI | `kipps apply` runs in a pipeline |
| Test by messaging from a phone | `kipps chat` — a terminal REPL against the live agent |
| Failures seen only in the web inbox | `kipps trace tail` streams agent steps and tool calls |
| Slow to scan 50 contacts or 20 campaigns | TUI lists them, filter as you type |

## The TUI

A single full-screen terminal app (think k9s / lazygit), keyboard first, no mouse needed. Panes:

- Agents — list, then drill into instructions, model, functions, knowledge base.
- Campaigns — the workflow drawn as an ASCII graph, run status, leads moving through it.
- Contacts — search, custom fields, full conversation history.
- Traces — live tail of every agent step and tool call, filter by agent or tool.
- Chat — an interactive conversation with the agent, so you test without a phone.
- Templates — approval status (pending / approved / rejected), one key to sync with Meta.

Each pane refreshes live, so you watch a real WhatsApp conversation drive the agent and the campaign at the same time.

## How it looks

Mockups, not screenshots. They show the intended feel.

### TUI — agents pane

```
┌ kipps ──────────────────────────────────────────────── org: Repairo · you@repairo.in ┐
│ [1] Agents  [2] Campaigns  [3] Contacts  [4] Traces  [5] Chat  [6] Templates          │
├───────────────────────────────────────────────────────────────────────────────────────┤
│  NAME                     TYPE       MODEL             AUTO-REPLY   FUNCTIONS           │
│ ▸ Repairo Service Agent   whatsapp   gemini-3.7-flash  on           3                   │
│   Lead Qualifier          whatsapp   gemini-3.6-flash  off          1                   │
│   Store Voicebot          voice      gemini-live       -            2                   │
├───────────────────────────────────────────────────────────────────────────────────────┤
│  Repairo Service Agent                                                                  │
│  knowledge base: 3 files trained · languages: en, hi, ta, +regional                     │
│  functions: report_issue · confirm_visit_booking · submit_rating                        │
├───────────────────────────────────────────────────────────────────────────────────────┤
│ ↑↓ move  ⏎ open  e edit  d diff  a apply  / filter  ? help  q quit                      │
└───────────────────────────────────────────────────────────────────────────────────────┘
```

### TUI — chat pane (test without a phone)

```
┌ Chat · Repairo Service Agent ───────────────────────────────────────────────────────────┐
│ you ▸ AC not cooling, E4 on the display                                                  │
│ bot ▸ E4 means blocked airflow. Is the air filter dirty? I can guide you on video.       │
│ you ▸ book a technician                                                                  │
│ bot ▸ [calls confirm_visit_booking] Which day? Morning, afternoon or evening?            │
│       ◟ trace: confirm_visit_booking → 200 visit_booked (412 ms)                         │
├───────────────────────────────────────────────────────────────────────────────────────┤
│ > _                                                                        ⏎ send  q back │
└───────────────────────────────────────────────────────────────────────────────────────┘
```

### TUI — traces pane (live tail)

```
┌ Traces · live ───────────────────────────────────────────────────────────────────────────┐
│ 14:02:09  report_issue          diagnose        safety 0.01  can-fix 0.97   820 ms  ok     │
│ 14:02:10  report_issue          save_ticket     RP-1043                      61 ms  ok     │
│ 14:03:51  confirm_visit_booking record_booking  2026-12-19 morning          120 ms  ok     │
│ 14:06:20  submit_rating         escalate        low_rating, problem_back      44 ms  esc    │
├───────────────────────────────────────────────────────────────────────────────────────┤
│ f filter by agent/tool   p pause   c clear   ⏎ expand payload                            │
└───────────────────────────────────────────────────────────────────────────────────────┘
```

### TUI — campaign as an ASCII graph

```
┌ Campaign · repairo-save-contact-fields ──────────────────────── status: running ──────────┐
│                                                                                            │
│   (API/Webhook) ──▶ [Router: ticket_id not empty] ──true──▶ (save contact)                 │
│                                                   └─false─▶ (end)                           │
│                                                                                            │
│   leads today: 7      saved: 7      errors: 0                                               │
└───────────────────────────────────────────────────────────────────────────────────────┘
```

### CLI — apply and diff

```
$ kipps diff ./repairo
~ agent  Repairo Service Agent   model gemini-3.6-flash -> gemini-3.7-flash
+ function confirm_visit_booking  (new)
+ function submit_rating          (new)
= kb      3 files                 (unchanged)
! template repair_completed       pending Meta approval

$ kipps apply ./repairo
applied 1 agent, 2 functions in 3.1s
```

### CLI — doctor (the silent-agent check)

```
$ kipps doctor
agent Repairo Service Agent
  auto-reply ............ on
  model + key ........... gemini-3.7-flash, key present
  gemini quota .......... FAIL  429 resource exhausted, resets in 00:42
  whatsapp number ....... connected (+91 76048 31363)
1 problem found: enable billing on the Gemini key, or switch the model.
```

## Config as code

A folder describes the whole setup. `kipps apply` makes the account match it; `kipps diff` shows what would change first.

```
repairo/
  agent.yaml            # instructions, model, language rules
  functions/
    report-issue.yaml   # method, url, header, attributes
    booking.yaml
    rating.yaml
  knowledge-base/
    error-codes.md
    warranty-policy.md
  templates/
    repair-completed.yaml
    visit-reminder.yaml
  campaigns/
    save-contact-fields.yaml
```

This is the part that makes a developer productive: the agent that took a day of clicking becomes one reviewable folder, applied in seconds, identical every time.

## Commands

Grounded in the real Kipps API (83 endpoints across contacts, campaigns, chatbot, voicebot, integrations and tenant).

### Auth
```
kipps login                     email + password sign-in, token kept in the OS keychain   POST /api/login/
kipps logout                    clear the stored token
kipps whoami                    show the signed-in user and org                            GET  /tenant/user-profile/, /tenant/organizations/
```

### Agents (WhatsApp / chatbot)
```
kipps agent list                list agents                                                GET  /kipps/chatbot/
kipps agent get <id>            show one agent
kipps agent apply <file>        create or update an agent from a file                       POST/PATCH /kipps/chatbot/
kipps agent duplicate <id>      copy an agent                                               POST /kipps/chatbot/{id}/duplicate/
kipps function apply <file>     add or update the agent's API functions                     (login-only)
kipps kb push <files>           upload and train knowledge base files                       (login-only)
```

### Voice agents
```
kipps voice list|get|apply      voice agent CRUD                                            GET/POST /speech/voicebot/
kipps voice config <id> <file>  speech config (voice, language, STT)                        /speech/voicebot/{id}/speech-config/
kipps voice from-template <id>  create from a Kipps template                                POST /speech/voicebot-templates/{id}/instantiate/
```

### Campaigns and workflows
```
kipps campaign list|get|apply   campaign CRUD                                               GET/POST/PATCH /campaign/campaigns/
kipps campaign start|stop|resume                                                            /campaign/campaigns/{uuid}/start|stop|resume/
kipps campaign duplicate <uuid>                                                             /campaign/campaigns/{uuid}/duplicate/
kipps workflow check <file>     validate a workflow without saving                          POST /campaign/campaigns/{uuid}/workflow/check/
kipps leads list <uuid>         leads moving through a campaign                             GET  /campaign/leads/
```

### Contacts
```
kipps contact list|get|create                                                              /api/v1/contacts/contacts/
kipps contact view <phone>      full details and conversation                              GET  /api/v1/contacts/view-details/{phone}/
kipps contact import <csv>      bulk upload                                                 POST /api/v1/contacts/contacts/bulk_upload/
kipps contact export            download as CSV                                            GET  /api/v1/contacts/contacts/export_csv/
kipps field apply <file>        custom fields                                              /api/v1/contacts/custom-fields/
kipps tag apply <file>          tags                                                       /api/v1/contacts/tags/
```

### Templates
```
kipps template list             show templates and Meta approval status                    GET  (whatsapp templates)
kipps template apply <dir>      create templates from files                                 (login-only)
kipps template sync             push to Meta and pull approval status                       (login-only)
```

### Testing and observability
```
kipps chat <agent>              interactive conversation in the terminal
kipps conversation get <phone>  read a WhatsApp conversation                                GET  /integrations/whatsapp-conversation-by-number/
kipps trace tail                stream agent steps and tool calls live
kipps doctor                    health check: auto-reply on, model + key set, quota healthy
```

### Project-level
```
kipps apply [path]              make the account match a folder of resource files
kipps diff [path]               show what apply would change first
kipps ui                        open the TUI
```

## Can the CLI do everything?

Almost. Three tiers, honest about what the API allows.

**Tier 1 — works today with the Api-Key.** Contacts, custom fields, tags, bulk import/export, campaigns (CRUD, start/stop, workflow check, leads), voice agents, reading conversations, org and profile.

**Tier 2 — needs `kipps login` (email + password to a JWT), because the Api-Key returns 401 here.** Creating or editing the agent, its functions, the knowledge base, and templates. The endpoints exist; they just only accept the dashboard session today. `kipps login` replays that session, so the CLI can still script all of it.

**Tier 3 — no CLI can do these, because they are Meta's, not Kipps'.** Connecting the WhatsApp number (Meta login / OTP), template approval (Meta reviews every template), and Meta Flow publishing (needs Meta business verification). These are external gates; the CLI can submit and then poll status, but it cannot grant them.

So: everything you *build and run* on Kipps can live in the CLI (Tier 1 directly, Tier 2 after login). The only things left in a browser are the Meta approvals, which are outside Kipps entirely.

## The honest constraint

Kipps' developer API key only reaches part of the platform. From testing: it works for contacts, campaigns, voicebots and reading templates, but creating an agent, a template, a function, a knowledge base or a Meta Flow returns 401 — those endpoints only accept the dashboard login (a JWT Bearer token), not the Api-Key header.

So kipps-cli needs two auth modes:

1. Api-Key — for the endpoints that already accept it.
2. `kipps login` with email and password — replays the same login the web app uses, stores the JWT in the keychain, and uses it for the dashboard-only endpoints.

Mode 2 is what makes the dashboard-only work scriptable today. The cleaner long-term fix is on Kipps' side: extend Api-Key auth (with scopes) to the agent, template, knowledge-base and function endpoints, so a CLI never needs a password. That is worth raising with them as a feature request.

## Libraries and stack

Proposed, not yet pulled in. Nothing is integrated at this stage.

| Concern | Library | Why |
|---|---|---|
| Language | TypeScript | Matches the Repairo codebase; its Kipps API client can be reused |
| CLI framework | oclif | Multi-command CLIs with plugins and auto-generated help; the base used by Heroku, Salesforce and Stripe CLIs |
| TUI | Ink (React for the terminal) | React model fits a live, multi-pane UI; used by Prisma, Cloudflare Wrangler, Gatsby |
| TUI widgets | ink-table, ink-text-input, ink-spinner | Tables, the chat input box, loading states |
| Prompts (outside the TUI) | @inquirer/prompts | `login` and confirmations |
| Validation | Zod | One schema validates resource files and typed API responses |
| Secret storage | keytar | Stores the login token in the OS keychain, not a plaintext file |
| Output styling | chalk | Colour for diff, doctor and status |
| HTTP | native fetch | No extra dependency; the Repairo Kipps client already uses it |

Alternative for a single static binary: Go with Bubble Tea and Lip Gloss (the Charm stack behind lazygit-style TUIs). It ships as one executable with no Node runtime, at the cost of not reusing the TypeScript client.

The Kipps API client, the resource schemas (Zod), and the apply/diff engine are shared by both the CLI and the TUI.

## Smallest useful first version

1. `kipps login` and the Api-Key client.
2. `kipps template apply` and `kipps template sync` — the task that hurt most this week.
3. `kipps trace tail` — see what the agent is doing without the web inbox.

Everything else builds on those three.
