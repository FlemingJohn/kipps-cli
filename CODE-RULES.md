# Code Rules for kipps-cli

Follow these rules in every `.ts` and `.tsx` file:

1. **Simple naming, no cryptic abbreviations, no jargon**
   - Use plain, readable English names for variables, functions, types, and props.
   - Avoid cryptic short names (`req`, `res`, `cfg`, `ctx`, `fn`, `tmp`, `idx`, `cb`, `el`) and abstract jargon (`dto`, `singleton`, `factory`).

2. **No comments in the code**
   - Do not write `//` or `/* */` comments inside `.ts` or `.tsx` files.
   - Make the code self-explanatory through clear function names, variable names, and small helper functions.

3. **No regular expressions**
   - Do not use `/.../` regex literals or `new RegExp(...)`.
   - Use plain string methods (`startsWith`, `endsWith`, `includes`, `indexOf`, `slice`, `split`, `trim`) and Zod built-in validators instead.

4. **Modular code**
   - Keep each file small and focused on one job.
   - Keep one-way dependencies across the four layers:
     - `commands/` and `tui/` call `engine/` and `kipps-client/`
     - `engine/` uses `resources/` and `kipps-client/`
     - `resources/` holds Zod schemas only
     - `kipps-client/` handles API calls, authentication, and endpoint paths
