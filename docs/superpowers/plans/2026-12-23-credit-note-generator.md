# Credit Note Generator Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A mobile-first, client-side Angular app that captures Indian GST credit-note data and renders a single-page, print-to-PDF credit note, hosted on GitHub Pages.

**Architecture:** A framework-free TypeScript **core** (money, types, calculations, number-to-words, validators) holds all business logic as pure functions and is unit-tested in isolation. A thin **Angular layer** (signal forms model + three components: Editor, Note, Settings) binds that core to the UI via `computed` signals. A typed `localStorage` store persists company + settings. The core carries the complexity; the Angular layer stays declarative.

**Tech Stack:** Angular 22, signal forms (stable in v22), TypeScript `strict`, `ng test` (Jasmine) as the default runner, GitHub Pages + GitHub Actions for deploy.

**Spec:** `docs/superpowers/specs/2026-12-23-credit-note-generator-design.md`

## Global Constraints

- **Angular 22**; signal forms API per the **live angular.dev** docs (the API moved during v21 — do not trust older tutorials).
- **TypeScript `strict` + `noImplicitAny`**; `any` is banned everywhere — use real types, generics, `unknown` + narrowing, or discriminated unions.
- **No excessive comments** — comment only the non-obvious *why*. Readability wins over cleverness unless performance has a clear, measured advantage.
- **Money is integer paise** — never floating-point rupees. One `Paise` alias and helpers; a single rounding point for "Round Off".
- **Fully client-side** — no backend. Must build and run under a GitHub Pages `base-href`.
- **Tax rate lives on the line item** (`gstRatePct`), equal to that item's HSN rate; all tax figures are derived, never typed twice.
- **Intra-state** (`seller.stateCode === buyer.stateCode`) → CGST + SGST (rate/2 each); **inter-state** → IGST (full rate).

## Review Focus

- **Inter-state note** → the tax block and HSN summary must show a single **IGST** figure, not CGST+SGST. (Task 5)
- **Mixed GST slabs** (e.g. 5% and 18% items) → tax totals and HSN summary must break out **one row per rate**, not collapse to one. (Task 5)
- **Round Off** → a subtotal+tax of e.g. ₹1234.56 must yield a round-off line and a whole-rupee gross total that still reconciles. (Task 6)
- **Corrupt / absent `localStorage`** → the settings store must fall back to defaults without throwing. (Task 8)
- **Amount-in-words** across a **paise fraction and the crore range** → correct Indian wording (lakh/crore) with the paise clause. (Task 7)

---

### Task 1: Project scaffold

**Files:**
- Create: project via `ng new credit-note` (standalone, routing, CSS)
- Modify: `tsconfig.json` (ensure `strict`, `noImplicitAny`, `strictNullChecks` true)
- Create: `src/app/core/placeholder.spec.ts` (temporary smoke test, removed in Task 2)

**Interfaces:**
- Produces: a buildable Angular 22 workspace with a passing test run.

- [ ] **Step 1:** Run `ng new credit-note --style=css --routing --ssr=false` into the repo root (merge into existing folder; keep `docs/`).
- [ ] **Step 2:** In `tsconfig.json` confirm `compilerOptions.strict: true` and add `"noImplicitAny": true` if not implied. Confirm `angularCompilerOptions.strictTemplates: true`.
- [ ] **Step 3:** Write `src/app/core/placeholder.spec.ts` with one test: `expect(1 + 1).toBe(2)`.
- [ ] **Step 4:** Run `ng test --watch=false`. Expected: build succeeds, 1+ specs PASS.
- [ ] **Step 5:** Commit: `chore: scaffold Angular 22 workspace with strict TS`.

---

### Task 2: Money (`Paise`) and domain types

**Files:**
- Create: `src/app/core/money.ts`, `src/app/core/money.spec.ts`
- Create: `src/app/core/types.ts`
- Delete: `src/app/core/placeholder.spec.ts`

**Interfaces:**
- Produces:
  - `type Paise = number` (integer hundredths of a rupee).
  - `rupeesToPaise(value: string | number): Paise`
  - `paiseToRupeeString(p: Paise): string` — Indian grouping, 2 decimals (e.g. `123456` → `"1,234.56"`).
  - `roundPaiseToRupee(p: Paise): Paise` — nearest whole rupee (half-up).
  - `types.ts`: `Party`, `LineItem`, `CreditNoteMeta`, `CreditNote`, `TaxLine`, `HsnSummaryRow`, `Totals` (shapes below).

Type shapes (exact field names later tasks rely on):

```ts
interface Party { name: string; address: string[]; gstin: string; state: string; stateCode: string; }
interface LineItem { description: string; hsn: string; gstRatePct: number; qty: number; unit: string; ratePaise: Paise; discountPct: number; }
interface CreditNoteMeta { number: string; date: string; reason: string; originalInvoiceNo: string; originalInvoiceDate: string; buyerOrderNo: string; buyerOrderDate: string; termsOfDelivery: string; declaration: string; }
interface CreditNote { meta: CreditNoteMeta; seller: Party; buyer: Party; items: LineItem[]; }
interface TaxLine { ratePct: number; taxablePaise: Paise; cgstPaise: Paise; sgstPaise: Paise; igstPaise: Paise; }
interface HsnSummaryRow { hsn: string; ratePct: number; taxablePaise: Paise; cgstPaise: Paise; sgstPaise: Paise; igstPaise: Paise; totalTaxPaise: Paise; }
interface Totals { subtotalPaise: Paise; taxLines: TaxLine[]; totalTaxPaise: Paise; roundOffPaise: Paise; grossTotalPaise: Paise; grossInWords: string; }
```

- [ ] **Step 1: Write failing tests** `money.spec.ts`:
  - `rupeesToPaise("1234.56")` → `123456`; `rupeesToPaise(100)` → `10000`; `rupeesToPaise("0")` → `0`.
  - `paiseToRupeeString(123456)` → `"1,234.56"`; `paiseToRupeeString(10000000)` → `"1,00,000.00"` (Indian grouping).
  - `roundPaiseToRupee(123456)` → `123500`; `roundPaiseToRupee(123449)` → `123400`.
- [ ] **Step 2:** Run `ng test --watch=false --include='**/money.spec.ts'`. Expected: FAIL (functions undefined).
- [ ] **Step 3:** Implement the signatures above in `money.ts`. Indian grouping (last 3 digits, then pairs). Delete the placeholder spec.
- [ ] **Step 4:** Run the money spec. Expected: PASS.
- [ ] **Step 5:** Commit: `feat(core): add Paise money helpers and domain types`.

---

### Task 3: Line amount + subtotal

**Files:**
- Create: `src/app/core/calc.ts`, `src/app/core/calc.spec.ts`

**Interfaces:**
- Consumes: `LineItem`, `Paise` (Task 2).
- Produces:
  - `lineAmountPaise(item: LineItem): Paise` — `qty × ratePaise`, less `discountPct`, rounded down to paise.
  - `subtotalPaise(items: readonly LineItem[]): Paise` — sum of line amounts.

- [ ] **Step 1: Write failing tests** `calc.spec.ts`:
  - item `{qty:2, ratePaise:10000, discountPct:0}` → `lineAmountPaise` `20000`.
  - item `{qty:1, ratePaise:10000, discountPct:10}` → `9000`.
  - `subtotalPaise([a,b])` sums both.
  - empty array → `0`.
- [ ] **Step 2:** Run `ng test --watch=false --include='**/calc.spec.ts'`. Expected: FAIL.
- [ ] **Step 3:** Implement `lineAmountPaise` and `subtotalPaise` in `calc.ts`.
- [ ] **Step 4:** Run the calc spec. Expected: PASS.
- [ ] **Step 5:** Commit: `feat(core): compute line amount and subtotal`.

---

### Task 4: State detection

**Files:**
- Modify: `src/app/core/calc.ts`, `src/app/core/calc.spec.ts`

**Interfaces:**
- Consumes: `Party` (Task 2).
- Produces: `isInterState(seller: Party, buyer: Party): boolean` — true when `stateCode` values differ (trimmed compare).

- [ ] **Step 1: Write failing tests:** same stateCode → `false`; different → `true`; whitespace-padded equal codes → `false`.
- [ ] **Step 2:** Run the calc spec. Expected: new tests FAIL.
- [ ] **Step 3:** Implement `isInterState`.
- [ ] **Step 4:** Run the calc spec. Expected: PASS.
- [ ] **Step 5:** Commit: `feat(core): detect inter-state supply`.

---

### Task 5: Tax lines + HSN summary (per rate slab, CGST/SGST vs IGST)

**Files:**
- Modify: `src/app/core/calc.ts`, `src/app/core/calc.spec.ts`

**Interfaces:**
- Consumes: `LineItem`, `TaxLine`, `HsnSummaryRow`, `isInterState` result.
- Produces:
  - `buildTaxLines(items: readonly LineItem[], interState: boolean): TaxLine[]` — one entry per distinct `gstRatePct`; `taxablePaise` = sum of that slab's line amounts; intra-state fills `cgstPaise`+`sgstPaise` (rate/2 each), inter-state fills `igstPaise`.
  - `buildHsnSummary(items: readonly LineItem[], interState: boolean): HsnSummaryRow[]` — one row per distinct `(hsn, gstRatePct)` pair, with `totalTaxPaise`.

- [ ] **Step 1: Write failing tests** covering the Review Focus:
  - Two items, same rate 18%, intra-state → one TaxLine, `cgst == sgst == taxable×9%`, `igst == 0`.
  - Same two items, inter-state → one TaxLine, `igst == taxable×18%`, `cgst == sgst == 0`.
  - **Mixed slabs:** items at 5% and 18% → `buildTaxLines` returns 2 entries; `buildHsnSummary` returns a row per `(hsn,rate)`.
  - HSN grouping: two items, same HSN + rate → one summary row with summed taxable.
- [ ] **Step 2:** Run the calc spec. Expected: FAIL.
- [ ] **Step 3:** Implement `buildTaxLines` and `buildHsnSummary` (group with a `Map` keyed by rate / `hsn|rate`).
- [ ] **Step 4:** Run the calc spec. Expected: PASS.
- [ ] **Step 5:** Commit: `feat(core): derive tax lines and HSN summary per rate slab`.

---

### Task 6: Totals + round off

**Files:**
- Modify: `src/app/core/calc.ts`, `src/app/core/calc.spec.ts`

**Interfaces:**
- Consumes: everything above; produces `Totals` (minus `grossInWords`, filled in Task 7's integration — or wired here with a passed-in words function).
- Produces: `computeTotals(note: CreditNote, inWords: (p: Paise) => string): Totals` — subtotal, tax lines, total tax, round-off to whole rupee, gross total, and `grossInWords` via the injected function.

- [ ] **Step 1: Write failing tests:**
  - subtotal ₹1000 + 18% tax (intra) → `totalTaxPaise == 18000`, `grossTotalPaise == 118000`, `roundOffPaise == 0`.
  - a case where subtotal+tax = `123456` paise → `grossTotalPaise == 123500`, `roundOffPaise == 44`.
  - `grossInWords` is populated from the injected `inWords` stub.
- [ ] **Step 2:** Run the calc spec. Expected: FAIL.
- [ ] **Step 3:** Implement `computeTotals` (inject `inWords` to keep `calc.ts` free of the words dependency).
- [ ] **Step 4:** Run the calc spec. Expected: PASS.
- [ ] **Step 5:** Commit: `feat(core): compute totals with round-off`.

---

### Task 7: Amount in words (Indian numbering)

**Files:**
- Create: `src/app/core/number-to-words.ts`, `src/app/core/number-to-words.spec.ts`

**Interfaces:**
- Consumes: `Paise` (Task 2).
- Produces: `rupeesInWords(p: Paise): string` — Indian system (lakh/crore), capitalised words, ending `"Only"`, with a `"and NN Paise"` clause when there is a fractional part.

- [ ] **Step 1: Write failing tests** (Review Focus):
  - `rupeesInWords(10000)` → `"One Hundred Rupees Only"`.
  - `rupeesInWords(12345650)` → `"One Lakh Twenty Three Thousand Four Hundred Fifty Six Rupees and Fifty Paise Only"`.
  - a crore-range value → contains `"Crore"`.
  - `rupeesInWords(0)` → `"Zero Rupees Only"`.
- [ ] **Step 2:** Run `ng test --watch=false --include='**/number-to-words.spec.ts'`. Expected: FAIL.
- [ ] **Step 3:** Implement `rupeesInWords` (split rupees/paise; group units/lakh/crore).
- [ ] **Step 4:** Run the spec. Expected: PASS.
- [ ] **Step 5:** Commit: `feat(core): Indian amount-in-words`.

---

### Task 8: Validators + settings store (localStorage)

**Files:**
- Create: `src/app/core/validators.ts`, `src/app/core/validators.spec.ts`
- Create: `src/app/data/settings-store.ts`, `src/app/data/settings-store.spec.ts`

**Interfaces:**
- Produces:
  - `isValidGstin(value: string): boolean` — 15-char GSTIN pattern (`\d{2}[A-Z]{5}\d{4}[A-Z]\d[A-Z\d]Z[A-Z\d]`).
  - `isValidStateCode(value: string): boolean` — two digits, `01`–`38`.
  - `type CompanySettings = { company: Party; autofillCompany: boolean; showHsn: boolean }`.
  - `SettingsStore` (Angular `@Injectable({providedIn:'root'})`): signals `company()`, `autofillCompany()`, `showHsn()`; methods `save(settings: CompanySettings): void`, reads from `localStorage` on construction, defaults on missing/corrupt JSON.

- [ ] **Step 1: Write failing tests:**
  - `validators.spec.ts`: a known-valid GSTIN → `true`; wrong length / lowercase → `false`; `"27"` → valid state code, `"40"` → invalid.
  - `settings-store.spec.ts`: with a mocked empty `localStorage`, store exposes default company + `autofillCompany=false`, `showHsn=true`; after `save(...)`, a fresh instance reads it back; **corrupt JSON in the key → defaults, no throw** (Review Focus).
- [ ] **Step 2:** Run both specs. Expected: FAIL.
- [ ] **Step 3:** Implement validators and `SettingsStore` (wrap `localStorage` access in `try/catch`; parse with a typed guard, never `any`).
- [ ] **Step 4:** Run both specs. Expected: PASS.
- [ ] **Step 5:** Commit: `feat(core): GSTIN/state validators and settings store`.

---

### Task 9: Settings view

**Files:**
- Create: `src/app/features/settings/settings.component.ts` (+ template), `settings.component.spec.ts`

**Interfaces:**
- Consumes: `SettingsStore`, validators, signal forms.
- Produces: a routed `SettingsComponent` that edits company fields + two toggles and calls `store.save(...)`.

- [ ] **Step 1: Write failing component test:** rendering the component, filling company name + a valid GSTIN + toggling `showHsn`, clicking Save, then asserting `SettingsStore.company().name` and `showHsn()` updated.
- [ ] **Step 2:** Run `ng test --watch=false --include='**/settings.component.spec.ts'`. Expected: FAIL.
- [ ] **Step 3:** Implement the component with a signal form; show a validation message when GSTIN invalid; mobile-first stacked layout.
- [ ] **Step 4:** Run the spec. Expected: PASS.
- [ ] **Step 5:** Commit: `feat(settings): company + toggles view`.

---

### Task 10: Editor view (credit-note signal form + live totals)

**Files:**
- Create: `src/app/features/editor/editor.component.ts` (+ template), `editor.component.spec.ts`
- Create: `src/app/core/empty.ts` (factory functions `emptyParty()`, `emptyLineItem()`, `emptyNote()`)

**Interfaces:**
- Consumes: `CreditNote` shape, `calc.ts`, `rupeesInWords`, `SettingsStore`.
- Produces: `EditorComponent` holding the credit-note signal form; `totals = computed(() => computeTotals(value(), rupeesInWords))`; add/remove line-item controls; autofills seller from `SettingsStore` when `autofillCompany()` is on. Exposes the current `CreditNote` via a shared signal/service for the Note view (see Task 12).

- [ ] **Step 1: Write failing component test:** instantiate with two line items (18%, intra-state), assert the rendered gross-total text equals `paiseToRupeeString(expected)`; adding a line item grows the items array; removing one shrinks it.
- [ ] **Step 2:** Run `ng test --watch=false --include='**/editor.component.spec.ts'`. Expected: FAIL.
- [ ] **Step 3:** Implement the signal form (items as a signal form array), `empty.ts` factories, derived `totals`, and the add/remove handlers. Collapse rare ref fields behind a "More details" section.
- [ ] **Step 4:** Run the spec. Expected: PASS.
- [ ] **Step 5:** Commit: `feat(editor): credit-note form with live totals`.

---

### Task 11: Note view (A4 render + print CSS)

**Files:**
- Create: `src/app/features/note/note.component.ts` (+ template), `note.component.spec.ts`
- Create: `src/app/features/note/note.component.css`
- Modify: `src/styles.css` (global `@media print` rules)

**Interfaces:**
- Consumes: the shared `CreditNote` signal + derived `Totals`; `SettingsStore.showHsn()`.
- Produces: `NoteComponent` rendering the full A4 layout (seller/buyer, trimmed invoice fields, items table, totals, amount-in-words, HSN summary when `showHsn()`, declaration + signatory, computer-generated footer).

- [ ] **Step 1: Write failing component test:** given a note with one 18% item inter-state, the HSN summary section shows an IGST column value and no CGST/SGST; with `showHsn()` false the summary is absent; seller/buyer names render.
- [ ] **Step 2:** Run `ng test --watch=false --include='**/note.component.spec.ts'`. Expected: FAIL.
- [ ] **Step 3:** Implement the template to the spec's ASCII layout; fixed A4 width container; `@media print` hides app chrome, sets page size, allows the items table to break across pages.
- [ ] **Step 4:** Run the spec. Expected: PASS.
- [ ] **Step 5:** Commit: `feat(note): A4 credit-note render with print CSS`.

---

### Task 12: Routing, shell, and shared note state

**Files:**
- Modify: `src/app/app.routes.ts`, `src/app/app.component.ts` (+ template)
- Create: `src/app/data/note-state.ts` (shared `signal<CreditNote>` service linking Editor ↔ Note)

**Interfaces:**
- Consumes: the three feature components.
- Produces: routes `''`→Editor, `note`→Note, `settings`→Settings; a nav/shell; `NoteState` service holding the live note so Editor writes and Note reads the same signal.

- [ ] **Step 1: Write failing test:** a routing/integration spec — navigating to `note` renders `NoteComponent`; `NoteState` set by the editor is visible to the note.
- [ ] **Step 2:** Run the spec. Expected: FAIL.
- [ ] **Step 3:** Wire routes, shell nav (Editor / Note / Settings), and `NoteState`; refactor Editor/Note to use it.
- [ ] **Step 4:** Run the spec and full `ng test --watch=false`. Expected: PASS.
- [ ] **Step 5:** Commit: `feat(app): routing, shell, shared note state`.

---

### Task 13: GitHub Pages deploy

**Files:**
- Create: `.github/workflows/deploy.yml`
- Create: `public/404.html` (SPA fallback) or configure hash routing in `app.routes.ts`
- Modify: `package.json` (build script with `--base-href`)

**Interfaces:**
- Produces: a CI workflow that builds with the correct `base-href` and publishes `dist/` to GitHub Pages.

- [ ] **Step 1:** Choose routing strategy for Pages (hash routing is simplest; otherwise add `404.html` that redirects to `index.html`). Implement it.
- [ ] **Step 2:** Add `deploy.yml`: on push to `main`, `npm ci`, `ng build --base-href /credit-note/`, upload artifact, deploy to Pages.
- [ ] **Step 3:** Run `ng build --base-href /credit-note/` locally. Expected: build succeeds, `dist/` produced.
- [ ] **Step 4:** Run full `ng test --watch=false`. Expected: PASS.
- [ ] **Step 5:** Commit: `ci: build and deploy to GitHub Pages`.

---

## Notes for the implementer

- Keep all business logic in `core/` as pure functions — components only bind signals to it. This is what keeps `any` out and the Angular layer thin.
- The signal-forms API is the main unknown; read the live angular.dev guide before Task 9/10 and mirror its current `formField`/schema style.
- A known-valid test GSTIN for specs: `27AAPFU0939F1ZV`.
