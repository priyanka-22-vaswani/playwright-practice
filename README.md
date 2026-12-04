[![Playwright Tests](https://github.com/priyanka-22-vaswani/playwright-practice/actions/workflows/playwright.yml/badge.svg)](https://github.com/priyanka-22-vaswani/playwright-practice/actions/workflows/playwright.yml)

# Playwright TypeScript Test Framework

UI, API and hybrid tests written with Playwright and TypeScript. Tests are tagged by risk, so pull requests get a fast smoke check and merges to `main` run the full suite on three browsers.

## What's in it

- **Risk-based CI:** tests are tagged `@smoke` or `@regression`. A pull request runs only the smoke tests on Chromium (about 30 seconds in my runs). A push to `main` runs the full suite on Chromium, Firefox and WebKit.
- **Page Object Model:** locators and actions live in page classes, and tests only describe behaviour.
- **Custom fixtures:** reusable setup (open the login page, sign in) handed to tests.
- **Data-driven tests:** one test body runs against several login and checkout inputs.
- **E2E shopping suite:** login, cart badge and checkout on a demo shop.
- **API tests:** GET, POST, PUT and DELETE checks using Playwright's request fixture, with no browser needed.
- **API + UI hybrid tests:** an article is created through the API, then checked in the UI.
- **Trace viewer:** a step-by-step replay with screenshots for debugging failures.

## Tech stack

TypeScript · Playwright · Node.js · GitHub Actions

## Project structure

```
pages/
├── LoginPage.ts      login page object
└── sauce.ts          shop page objects (login, inventory, cart, checkout)
tests/
├── fixtures.ts       custom fixtures
├── login.spec.ts     login tests
├── api.spec.ts       API tests
├── shop.spec.ts      shopping E2E tests
└── hybrid.spec.ts    API + UI hybrid tests
playwright.config.ts
.github/workflows/playwright.yml
```

## How to run

```
npm ci
npx playwright install
npx playwright test
```

Run only the smoke tests on one browser (quotes are needed in PowerShell):

```
npx playwright test --grep "@smoke" --project=chromium
```

Open the report: `npx playwright show-report`

Record traces: `npx playwright test --trace on`

## Test targets

These are public practice sites, so a run can occasionally fail because of the site and not the tests.

- UI and login: [the-internet.herokuapp.com](https://the-internet.herokuapp.com)
- Shopping flow: [saucedemo.com](https://www.saucedemo.com)
- Plain API tests: [jsonplaceholder.typicode.com](https://jsonplaceholder.typicode.com)
- Hybrid tests: the RealWorld "Conduit" demo ([UI](https://vue-vuex-realworld.netlify.app) and [API](https://api.realworld.show/api))

## Notes from building the hybrid tests

- On this demo host, newly created articles can only be read with the author's token.
- The UI host only serves the home page directly, so the tests navigate by clicking.