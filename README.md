# kLoy – electric car cover enrollment flow

**Run it** (Node 18+): `npm install && npm start`, then open **http://127.0.0.1:4000**.
**Test it**: `npm test` – boots the API in memory (no running server needed, `db.json` untouched) and checks that every translation file has the same keys as `en.json`.

## Structure

```
backend/                  Mock API (JSON Server) – also serves the frontend
  server.js               Entry point (PORT / HOST env vars)
  src/app.js              createApp(): static files, /v1 header guard, routes, json-server router
  src/config.js           Port, program id, paths
  src/routes/quotes.js    POST /v1/quotes   – validation + eligibility
  src/routes/contracts.js POST /v1/contracts – premium summed from quote data, never annual ÷ 12
  src/lib/                Error envelope, date helpers
  data/db.json            Models, quote / contract templates, issued quotes and contracts
  test/api.test.js

frontend/                 Plain HTML / CSS / JS – native ES modules and custom elements, no build step
  index.html              Page shell: <kloy-header>, <kloy-hero>, <kloy-addons>, <kloy-enrollment>, <kloy-footer>
  js/boot.js              Blocking <head> script: applies saved theme + language before first paint
  js/main.js              Entry: theme → translations → define components
  js/core/                Framework-free services
    kloy-element.js       Base class for every component (render once, data-i18n, localize() hook, emit())
    html.js               html`` tagged template – auto-escapes interpolations
    i18n.js               Language service (en / fr / es), saved in localStorage
    theme.js              Light / dark service, saved in localStorage, follows the OS until chosen
    storage.js            Safe localStorage wrapper
    api.js, config.js, format.js, dates.js
  js/ui/templates.js      Stateless building blocks: button, checkbox, notice, summaryCard, emptyState…
  components/
    layout/               kloy-header, kloy-hero, kloy-footer
    ui/                   kloy-field, kloy-notice, kloy-progress, kloy-wizard-actions, kloy-addons,
                          kloy-addon-card, kloy-theme-toggle, kloy-language-switcher
    enrollment/           kloy-enrollment (flow + state) and the six step components (extend WizardStep)
  css/                    tokens.css (all colours / sizes, light + dark), base.css, ui.css, main.css (manifest)
  i18n/                   en.json, fr.json, es.json – identical keys (checked by npm test)
```

## How things fit together

- **Components** render light DOM, so the global tokens apply. Each folder holds `name.js` + `name.css`;
  composite components import their children, and `css/main.css` lists every stylesheet.
- **Translations**: static text uses `data-i18n="key"` (also `-placeholder`, `-aria-label`, `-title`) and
  re-translates itself. Text that depends on the locale (prices, dates, summaries) is rendered in a component's
  `localize()` hook, which runs on every language change. Validation errors keep their key, so they switch
  language too. To add a language: add `i18n/xx.json`, an entry in `LANGUAGES` (`js/core/i18n.js`) and the
  code to the allow-list in `js/boot.js`.
- **Theme**: `<html data-theme="light|dark">`. Only `css/tokens.css` defines colours per theme.
  The user's choice is stored under `kloy.theme`. With no choice saved, the OS preference is followed live.
- **Enrollment**: `kloy-enrollment` owns state (`enrollment-state.js`, pure functions) and API calls.
  Steps render from state via `update(state)` and report user intent with events (`coverage-change`,
  `enrollment-restart`); the notice emits `notice-action`, the action bar `wizard-next` / `wizard-prev`.
- **API base**: same origin by default. To serve the frontend from another dev server, add
  `<meta name="kloy-api-base" content="http://127.0.0.1:4000">` to `index.html` (CORS is enabled).

## Decisions

- Six steps as in the brief. Eligibility is decided by the API; the UI turns a 422 into a plain-language message with a way forward. Codes go to the console only.
- Changing vehicle or driver answers re-quotes and clears the package choice; going back otherwise keeps everything.
- After the contract is issued the Previous button disappears so the policy cannot be re-issued. Forward swipe never submits the contract.
- Brand: BMW-style navy, a single electric blue, white/silver, Poppins substituted for BMW's licensed face. Own wordmark, no roundel. Dark skin is invented: deep navy surfaces. Contrast was chosen for AA (accent text is lightened in dark), but I did not run an automated audit.
- French and Spanish are machine-assisted.

## Documentation oddities

The API doc's instant format reads `YYYYMM-DDThh:mm:ssZ` (typo); the eligibility text says "more than two claims" and the test table says "3 or more" (same thing). `x-program` is also in the body.
