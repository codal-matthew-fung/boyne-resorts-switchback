# Boyne Resorts Front End

The base for the Boyne Resorts headless storefront and My Account experience. It is the
starting point the team builds on: a Next.js and TypeScript app with a token driven design
system, a testing setup that catches problems early, and the conventions we want every
contributor to follow.

It started as a proof of concept for switching brands and themes. That part works and is now
one of the foundations of the project.

## What this project gives you

- **A UI that changes with the brand.** Colors, fonts, spacing and corner shapes come from
  JSON token files, so launching a new resort is a data change, not a code change.
- **Shift left testing.** Unit tests, browser tests and accessibility checks run on your machine
  before code is committed, and the same scripts are ready to run in a pipeline.
- **A stack that matches Boyne's current storefront.** Next.js 16, React 19, Tailwind CSS 4 and
  TypeScript, with the same versions as `old-storefront/web`, so Boyne's team can own it later.
- **Components built in isolation.** Storybook shows each component in any brand and theme.

## Tech stack

| Area          | Tool                                    |
| ------------- | --------------------------------------- |
| Framework     | Next.js 16 (App Router), React 19       |
| Language      | TypeScript (strict)                     |
| Styling       | Tailwind CSS 4, driven by design tokens |
| Components    | Storybook 10                            |
| Unit tests    | Vitest, Testing Library                 |
| Browser tests | Playwright, with axe for accessibility  |
| Code quality  | ESLint, Prettier, Husky, lint-staged    |
| Runtime       | Node 22 (see `.nvmrc`)                  |

## Getting started

Use Node 22. With nvm, run `nvm use`.

```bash
npm install
cp .env.example .env              # then adjust the values, see Configuration
npx playwright install chromium   # one time, needed for browser tests and the pre-commit hook
npm run dev                       # the Next.js app
npm run storybook                 # the component library in Storybook
```

## Configuration

Set these in `.env`. Only the first two are in `.env.example`.

| Variable             | Purpose                                                                                         |
| -------------------- | ----------------------------------------------------------------------------------------------- |
| `NEXT_BOYNE_BRAND`   | Brand for this build, for example `boyne-resorts`. Defaults to `boyne-mountain` with a warning. |
| `NEXT_BOYNE_THEME`   | Theme for this build, for example `compact`. Defaults to `default` with a warning.              |
| `NEXT_APIS_BASE_URL` | Base URL of the Boyne API. Defaults to `http://127.0.0.1:3000`.                                 |

The brand and theme are chosen when the app is built, so each deployment serves one brand.

Example of choosing a brand and theme for a single run:

```bash
NEXT_BOYNE_BRAND=gatlinburg NEXT_BOYNE_THEME=compact npm run dev
```

## Brands and themes

Think of the look of the site as two layers that you can mix and match:

- **Brand** controls colors and typography (fonts and text sizes).
  These live in `tokens/brands/`.
- **Theme** controls spacing and corner shapes (how roomy and rounded things feel).
  These live in `tokens/themes/`.

Each brand and theme is one JSON file. The build reads one brand and one theme, then writes a
single stylesheet that the site uses. Tailwind turns those values into ordinary class names, so
a developer writes things like `bg-primary`, `font-heading` or `rounded-sm` and gets the right
value for the active brand and theme.

Use the semantic class names in components. Do not use raw colors or sizes, or the component
will not follow the brand.

### Generated stylesheets

Generated files are never edited by hand and are ignored by Git. They are rebuilt automatically:

- **Next.js app:** `src/styles/generated/theme.css`, built from the brand and theme you
  selected. It is rebuilt before `npm run dev` and `npm run build`.
- **Storybook:** `src/styles/generated/theme.storybook.css`, built from every brand and every
  theme at once. It is rebuilt before `npm run storybook` and `npm run build-storybook`.

### Adding or changing a brand or theme

Update or add the JSON file in `tokens/brands/` or `tokens/themes/`. No code changes are needed.
If you add a new one, also add its name to the lists at the top of `.storybook/preview.tsx` so it
appears in the Storybook toolbar.

### Using Storybook to preview brands and themes

1. Run `npm run storybook`.
2. Use the **Brand** and **Theme** dropdowns in the toolbar.
3. The page updates immediately, so you can compare brands without restarting anything.

This works because the Storybook stylesheet includes every brand and theme, and the toolbar
switches between them by changing an attribute on the page. The Next.js app does not use this.

## Testing

We test early and often. Each layer is fast, and the cheaper ones run first.

| Layer         | Tool                    | Where                       | What it covers                              |
| ------------- | ----------------------- | --------------------------- | ------------------------------------------- |
| Static checks | ESLint, Prettier, `tsc` | whole repo                  | Style, accessibility lint rules, types      |
| Unit          | Vitest, Testing Library | `test/`                     | Logic and components in isolation           |
| Browser       | Playwright              | `e2e/`                      | What a visitor sees in the production build |
| Accessibility | axe through Playwright  | `e2e/accessibility.spec.ts` | WCAG 2.2 AA checks on each page             |

### Unit tests

```bash
npm run test              # run once
npm run test:watch        # re-run on change
npm run test:coverage     # report coverage
```

### End to end tests

Browser tests open the production build in a real browser and check what a visitor sees.

```bash
npm run test:e2e                    # build, serve on port 3100, run every test
npx playwright test header          # only specs whose file name matches
npx playwright test --ui            # pick and watch tests in the Playwright UI
npx playwright show-report          # open the HTML report from the last run
```

Notes for writing tests:

- Find things the way a user does: `getByRole`, then `getByLabel`, then `getByText`. We never
  use `getByTestId` and do not add `data-testid` attributes. If an element cannot be found by
  role, label or text, fix the markup so people using assistive tech can find it too.
- `e2e/accessibility.spec.ts` runs axe against each page. Add every new page to it. Automated
  checks catch only part of WCAG, so they do not replace a manual or third party audit.
- To test as a logged in visitor, call `signIn(context)` from `e2e/helpers/session.ts`. It sets
  the login cookie, so the test does not need the API or Axess.
- The tests start their own server. Locally, one already running on port 3100 is reused and
  can be out of date, so stop it if results look wrong.
- `npm run test` (Vitest) does not run these. Playwright specs only run through `test:e2e`.

### Before code is committed

The Husky pre-commit hook runs lint-staged (ESLint and Prettier on changed files), the type
check, the unit tests, then the browser tests. A failing step stops the commit. You need the
Playwright browser installed once (see Getting started) or the hook fails.

## Scripts

```bash
npm run dev                     # build the app theme, then start the Next.js dev server
npm run build                   # build the app theme, then create a production build
npm run start                   # run the production build
npm run build-theme             # rebuild only the app theme stylesheet
npm run storybook               # build the Storybook theme, then start Storybook
npm run build-storybook         # build the Storybook theme, then create a static Storybook
npm run build-theme-storybook   # rebuild only the Storybook theme stylesheet
npm run test                    # run the unit tests once
npm run test:watch              # run the unit tests and re-run them when files change
npm run test:coverage           # run the unit tests and report coverage
npm run test:e2e                # run the browser tests with Playwright
npm run lint                    # check the code for problems
npm run typecheck               # check the types with tsc
npm run format                  # format every file with Prettier
npm run format:check            # fail if any file is not formatted
npm run check                   # lint, format check, typecheck and unit tests
```

`check` is for running the fast checks locally. A pipeline should call the scripts above as
separate stages: static checks and unit tests first, then the build, then the browser tests.

## Conventions

- Components are function components, one per file, with a typed props interface and no `any`.
  ESLint enforces this, along with naming rules and accessibility rules.
- Each component has its own folder with the component, an `index.ts` and Storybook stories.
- Follow the Boyne
  [Code and Component Conventions](https://gocodal.atlassian.net/wiki/spaces/BR/pages/5635309617/Code+and+Component+Conventions).
- Use semantic HTML and meet WCAG 2.2 AA. Start from native elements, and never rely on color
  alone to show state.

## Authentication

Logging in posts the email and password to the Boyne API
(`/v1/<resort>/auth/login`). The returned access token and tenant are kept in `httpOnly`
cookies, so browser scripts cannot read them. Server components read the session through
`src/lib/session.ts`, which sends logged out visitors to `/login`.

**Parked: Auth0.** This app is reached by redirect from another app, not as the whole storefront.
The Axess login above is the live flow, and it was built to demonstrate the e2e testing setup.
Auth0 is meant only to tell whether the current session is valid. That code is in place but
commented out, because Auth0 is not set up or confirmed yet. Look for `PARKED` in:
`src/auth.ts`, `src/types/next-auth.d.ts`, `src/app/login/auth0-route.parked.ts`,
`src/app/api/auth/[...nextauth]/route.parked.ts`, `src/lib/session.ts`,
`src/app/logout/actions.ts`, `e2e/helpers/session.ts`, `e2e/*.spec.ts`, `playwright.config.ts`
and `.env.example`. The `next-auth` dependency stays in `package.json` for now.

## Folder guide

```
tokens/
  brands/<brand>.json        # colors and typography for each brand
  themes/<theme>.json        # spacing and corner shapes for each theme
  raw-figma-export.json      # the original design export, kept for reference
scripts/
  build-theme.mjs            # builds the app stylesheet from the chosen brand and theme
  build-theme-storybook.mjs  # builds the Storybook stylesheet from all brands and themes
  lib/                       # shared helpers that read tokens and write the CSS
src/
  app/                       # the Next.js pages, server actions and global styles
  components/                # reusable UI pieces, each with its own Storybook stories
  lib/                       # shared code such as session handling
  styles/
    base.css                 # shared base styles for the app and Storybook
    generated/               # generated stylesheets (not stored in Git)
e2e/                         # Playwright browser and accessibility tests
test/                        # Vitest unit tests
.storybook/                  # Storybook settings, including the brand and theme toolbar
.husky/                      # the pre-commit hook
```

## Current status

- The app, the build process, the tests and Storybook are all working.
- Boyne Resorts and Gatlinburg have real brand token files.
- `boyne-mountain` and `big-sky` are placeholders until their tokens are ready.
- The two themes, `default` and `compact`, are working examples. Final values are still to come.
- The pages are a skeleton: home, login and a bare account page. Account features are built
  during development.
- No CI pipeline is configured yet. It will be added in Azure Pipelines once those are available.
