# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

Headless storefront and My Account front end for Boyne Resorts. Next.js 16 (App Router), React 19, TypeScript (strict), Tailwind CSS 4, Storybook 10. Node 22 (`nvm use`). See `README.md` for the full guide.

## Commands

```bash
npm install
cp .env.example .env              # then adjust values (never print or commit .env)
npx playwright install chromium   # one time, for browser tests
npm run dev                       # builds the app theme, then next dev
npm run build                     # builds the app theme (prebuild), then next build
npm run storybook                 # builds the Storybook theme, then Storybook on :6006
npm run check                     # lint + format:check + typecheck + unit tests
npm run lint | typecheck | format | format:check
npm test                          # Vitest, run once (tests live in test/)
npx vitest run test/text.test.tsx # single unit test file
npx vitest run -t "name"          # single unit test by name
npm run test:e2e                  # Playwright: builds, serves on :3100, runs all specs
npx playwright test header        # single e2e spec by file name match
```

- Pre-commit hook (`.husky/pre-commit`): `lint-staged` (ESLint + Prettier on staged files), then `npm test`. Typecheck and Playwright run only in `azure-pipelines.yml`, so run `npm run typecheck` yourself before pushing.
- Run one brand and theme for a single run: `NEXT_BOYNE_BRAND=gatlinburg NEXT_BOYNE_THEME=compact npm run dev`.

## Architecture

- **Token pipeline drives all styling.** `tokens/brands/<brand>.json` (colors, typography) and `tokens/themes/<theme>.json` (spacing, corner shapes) are the source of truth. `scripts/build-theme.mjs` reads one brand and one theme (from `NEXT_BOYNE_BRAND` / `NEXT_BOYNE_THEME`) and writes `src/styles/generated/theme.css`. `scripts/build-theme-storybook.mjs` writes `theme.storybook.css` containing every brand and theme. Shared logic is in `scripts/lib/` and `src/styles/` (`load-tokens.mjs`, `generate-theme-css.mjs`). Tailwind exposes the values as semantic classes (`bg-primary`, `font-heading`, `rounded-sm`).
- **One brand per deployment.** Brand and theme are fixed at build time. Storybook is the exception: its toolbar switches them at runtime through a page attribute.
- `src/app/`: pages and server actions (home, `login`, `logout`, `account`). `src/components/<Name>/`: component, `index.ts` and stories together. `src/lib/session.ts`: reads the session cookies server side and redirects logged out visitors to `/login`.
- Auth (current, placeholder): `src/app/login/actions.ts` posts to an external Boyne API (`/v1/<resort>/auth/login`, base URL from `NEXT_APIS_BASE_URL`). Token and tenant are stored in `httpOnly` cookies. This login UI and flow exist only to enable e2e tests. Do not treat them as final or build on them.
- Auth (target): authentication will be an Auth0 request to Boyne's Auth0 tenant, made from a server route in this app. The separate API service is not part of the plan, so `NEXT_APIS_BASE_URL` and the `/v1/<resort>/auth/login` call are to be replaced. Session reading stays in `src/lib/session.ts`, with the session kept in `httpOnly` cookies.
- **API layer lives in this repo for R1.** Pages call this app's own server routes and Server Actions, never an external system directly. Those routes sit behind a thin server-side integration module that talks to the back end pieces (Axess AIC, C360, Boyne's Account API through APIM). Keep external credentials and calls server side only. Pass a property code on every integration call so other properties join as configuration. Keep the module's interface narrow so it can later be lifted into its own repo and service. This is the intended design: only auth and session exist today, so most of the integration module is still to be built.
- Tests: `test/` is Vitest (unit, jsdom via `vitest.setup.ts`). `e2e/` is Playwright against the production build, including axe accessibility checks.

## Conventions

- Use semantic Tailwind classes only. Never hardcode colors or sizes in components, or they will not follow the brand.
- Function components, one per file, typed props interface, no `any`. ESLint enforces this plus naming and a11y rules.
- Every component gets its own folder with `index.ts` and Storybook stories.
- Semantic HTML, WCAG 2.2 AA, never convey state by color alone.
- Tests find elements by `getByRole`, then `getByLabel`, then `getByText`. Do not use `getByTestId` or add `data-testid`. Fix the markup instead.
- Add every new page to `e2e/accessibility.spec.ts`.
- For a logged in e2e test, call `signIn(context)` from `e2e/helpers/session.ts` (sets the cookie, no API needed).
- Follow the Boyne Code and Component Conventions linked in `README.md`.

## Glossary

- **Brand**: colors and typography. Real tokens exist for `boyne-resorts` and `gatlinburg`. `boyne-mountain` and `big-sky` are placeholders.
- **Theme**: spacing and corner shapes. `default` and `compact` are working examples with non-final values.

## Gotchas

- `AGENTS.md` warns that this Next.js version has breaking changes. Read the relevant guide in `node_modules/next/dist/docs/` before writing Next.js code. `next dev` rewrites that block, so do not hand edit it.
- `src/styles/generated/` is gitignored and rebuilt by scripts. Never edit it by hand.
- Adding a brand or theme: add the JSON file, then add its name to the lists at the top of `.storybook/preview.tsx` so it shows in the toolbar.
- Playwright reuses any server already on port 3100 locally. A stale one gives misleading results, so stop it first.
- `npm test` does not run Playwright specs. They only run through `npm run test:e2e`.
- `dev` runs `build-theme` explicitly and there is no `predev`. This is deliberate: pnpm and Yarn 2+ skip pre-scripts, and the theme must be regenerated when the brand changes. Do not move it back into a `predev` hook.
- `dotenv` is a devDependency, and Chromatic was removed from `package.json` and the Storybook addons. A deploy that installs without dev dependencies and then runs `npm run build` would fail on `dotenv`. Do not re-add Chromatic.
- Keep pages portable, in case the account pages are later shipped as a package into the legacy resort app instead of running as this standalone app. That means no root layout or global CSS assumptions in page content, one interface for reading the current user instead of reading cookies in pages, relative links (`/shop`, `/myaccount`), and integration code that takes its credentials from configuration.
- Unset `NEXT_BOYNE_BRAND` / `NEXT_BOYNE_THEME` fall back to `boyne-mountain` / `default` with only a warning, which can hide a misconfigured build.

## Environments

CI is Azure Pipelines (`azure-pipelines.yml`): static checks and unit tests, then browser tests. Deployment targets are not documented in this repo. Ask before any deploy.
