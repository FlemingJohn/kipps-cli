# Project structure

The empty files are in place. This explains what each one is for, so the code can be filled in later. No implementation is written yet.

## Layers

Three layers, one direction of dependency: commands and TUI use the engine and the client; the client talks to Kipps; nothing lower reaches up.

```
commands/ , tui/      what the user runs or sees
      │
   engine/            load files, diff, apply
      │
  resources/          Zod schemas (the shape of a resource file)
      │
 kipps-client/        HTTP to Kipps, auth, endpoint paths
```

## src/kipps-client

The only place that makes HTTP calls to Kipps.

- `kipps-client.ts` — one typed client; sends the Api-Key or the login token, returns parsed, typed responses.
- `auth.ts` — `login` (email + password to a JWT), token read/write in the OS keychain.
- `endpoints.ts` — the Kipps endpoint paths in one place, so no URL is written inline anywhere else.

## src/resources

One Zod schema per resource kind. These are the single source of truth: they validate the file the user wrote and the response Kipps returned.

- `agent-schema.ts`, `function-schema.ts`, `campaign-schema.ts`, `template-schema.ts`, `contact-schema.ts`.

## src/engine

Pure logic, no side effects beyond reading files.

- `load-resources.ts` — read a folder, parse each file, validate against its schema.
- `diff.ts` — compare desired (files) against live (Kipps); produce a list of changes.
- `apply.ts` — turn a diff into the client calls that make Kipps match the files.

## src/commands

One file per command (oclif convention). Each file parses flags, calls the engine or client, prints the result. No business logic lives here.

- Top level: `login.ts`, `whoami.ts`, `doctor.ts`, `chat.ts`, `diff.ts`, `apply.ts`, `ui.ts`.
- `agent/` — `list`, `get`, `apply`, `duplicate`.
- `campaign/` — `list`, `apply`, `start`, `workflow-check`.
- `template/` — `list`, `apply`, `sync`.
- `contact/` — `list`, `import`, `export`.
- `trace/` — `tail`.

## src/tui

The Ink app. Small components, one job each.

- `app.tsx` — root; switches panes on the number keys, draws the header and footer.
- `panes/` — one file per pane: `agents`, `campaigns`, `contacts`, `traces`, `chat`, `templates`.
- `components/` — shared pieces: `header`, `table`, `keybindings-footer`, `workflow-graph` (the ASCII campaign graph).
- `hooks/` — data for the panes: `use-agents`, `use-live-traces`.

## examples/repairo

A ready resource folder to apply, and the demo for the pitch. Mirrors what was built by hand on Kipps this week.

- `agent.yaml`, `functions/` (report-issue, booking, rating), `templates/repair-completed.yaml`, `campaigns/save-contact-fields.yaml`, `knowledge-base/` (the trained files).

## Not created yet (generate in the IDE)

Left out on purpose, since nothing is integrated at this stage:

- `package.json` — generate with the oclif initializer, then add Ink and the libraries listed in the README.
- `tsconfig.json` — strict TypeScript, JSX set to `react-jsx` for the `.tsx` TUI files.
- `.gitignore`, `.eslintrc`, test files.

## Build order (suggested)

1. `kipps-client` + `auth`, then `login` and `whoami` — prove the connection.
2. `resources` schemas + `engine/load-resources` — read and validate files.
3. `template/apply` + `template/sync` — the task that hurt most this week.
4. `engine/diff` + `engine/apply` + the top-level `diff` and `apply`.
5. `doctor` — the silent-agent check.
6. `tui/app` and the panes, starting with `traces` and `chat`.

Read CODE-RULES.md before writing any of it.
