# Code rules

Read before writing any code in this repo. These are hard rules, not preferences.

## Naming
- Full, descriptive names. No cryptic abbreviations, no single letters except a loop index.
- A name says what the thing is or does: `loadResources`, `kippsClient`, `agentSchema` — not `lr`, `kc`, `as`.

## Comments
- No comments. The code explains itself through names and structure.
- If a line needs a comment to be understood, rename or split it instead.

## Structure
- Modular: one responsibility per file, one job per function.
- The logic is visible in the code, read top to bottom. No hidden control flow.
- One command per file. A command only parses flags, calls the engine or client, and prints. No business logic in a command file.
- The engine is pure: it reads files and computes. Side effects (HTTP, keychain, stdout) live only in the client and the commands.
- Zod schemas in `resources/` are the single source of truth for a resource's shape. Do not redefine the shape anywhere else.

## No fallback logic
- No catch-all `try/catch` that swallows an error and continues.
- No silent defaults that paper over missing or wrong input.
- If something is missing or invalid, fail loudly with a clear message that says what to fix.
- Errors are thrown explicitly and handled at the top level, once.

## TypeScript
- Strict mode. No `any`. No non-null `!` to silence the compiler.
- Types come from the Zod schemas (`z.infer`), not hand-written duplicates.
- No default export except where oclif or Ink requires it.

## TUI
- Small, single-purpose components. A pane composes components; it does not fetch and render and handle keys all in one file.
- Data fetching lives in `hooks/`, not inside a component's body.

## Before a commit
- The code type-checks with no errors and no `any`.
- One file per commit, `feat:` or `fix:` subject only, no body.
