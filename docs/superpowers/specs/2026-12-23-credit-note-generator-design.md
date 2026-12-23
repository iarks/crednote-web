# Credit Note Generator — Design

**Date:** 2026-12-23
**Status:** Draft for approval
**Size:** Project (full design)

## Intent & why

A personal learning project to brush up frontend skills — specifically **Angular 22 signal forms**, which the author has never used. It rebuilds the author's old Android app ([`iarks/crednote`](https://github.com/iarks/crednote)) as a **browser-rendered, mobile-first web app** that captures credit-note data on a phone, renders a single-page **Indian GST-style credit note**, and lets the user **print to PDF via the browser**. It is hosted on **GitHub Pages** (static, fully client-side).

The point is the reps, not the business: signal forms, computed/derived signals, and localStorage persistence are the muscles being trained.

## Goals

- Mobile-first form to capture all credit-note data comfortably on a phone.
- Render a faithful **A4 single-page** GST credit note from that data.
- Browser **print → PDF** (no server-side PDF generation).
- Fully client-side static SPA, deployable to **GitHub Pages**.
- Exercise Angular **signal forms**, **computed signals** for all derived values, and **localStorage** persistence.

## Non-goals

- No backend, database, or authentication.
- No saving / listing / editing of past credit notes (possible future work).
- **No draft autosave for now** — only company + settings persist. The form model is kept cleanly serializable so autosave is a cheap later bolt-on (one `effect()` to write + a rehydrate on load).
- No e-invoice / IRN / GSTN API integration.
- No multi-page notes — single A4 page only.
- Not a pixel-perfect clone of the old Android layout (scope **B**, trimmed — chosen with the author).

## Anti-goals (failure even if it technically works)

- **Double data entry** — the HSN tax summary must be *derived* from line items, never re-typed (the old app forced this; it is the thing we are explicitly fixing).
- A desktop-first form that is painful to fill on a phone.
- Breaking on GitHub Pages because of base-href / SPA routing.
- Money rounding errors from naive floating-point arithmetic.

## Constraints

- **Angular 22**, signal forms (graduated to stable in v22). The exact signal-forms API moved during v21 (`field` → `formField`, etc.) — the builder must pull the **live angular.dev signal-forms docs** rather than trust older tutorials.
- **Static hosting on GitHub Pages** — needs correct `base-href` and an SPA routing strategy (hash routing or a `404.html` fallback).
- **Print fidelity** — `@media print` CSS, fixed A4 width, controlled page breaks, hide form chrome when printing.
- **Money math** — the old app used `BigDecimal`. Avoid float; use integer paise or a small decimal representation. Rounding mode matters for the "Round Off" line.

## Approaches considered

**Framework** (settled earlier with the author): React / Svelte / vanilla were weighed; **Angular was chosen deliberately** to practice signal forms. Not reopened.

**Scope of the rebuild:**
- **A — Pixel-faithful clone** of the old Tally-style layout with all 13 reference fields. *Rejected* by the author.
- **B — Faithful note, trimmed form.** *Chosen.* Keep the core (seller, buyer, line items, tax summary, totals, declaration, signatory); drop/collapse rarely-used reference fields.

**HSN tax summary:**
- Manual entry (old app). *Rejected* — double entry, an anti-goal.
- **Derived from line items** — *Chosen.* Group line items by HSN, sum taxable amount, apply the rate → a computed signal.

**Where the GST rate lives:**
- In the old Android app, the line item (`Good`) carried *no* tax rate; the `HsnDetails` rows held `centralTaxRate` / `stateTaxRate` and a manually-typed taxable amount. GST rate was therefore **per-HSN** (which is also legally correct — rate is tied to the HSN code).
- **Chosen:** store `gstRate%` **on the line item, beside its HSN** — it *is* that HSN's rate, and items sharing an HSN share it. Derive the HSN summary by grouping. This keeps the old app's per-HSN truth, needs no double entry, and makes mixed rate slabs (5/12/18/28%) fall out automatically. A separate HSN-master rate table is possible later but not now.

## Decisions made

1. **Two views.** A mobile-first **form view** (the editor) and an **A4 note view** (the print target). The user fills the form, previews the note, and prints from the note view.
2. **Derive everything computable** as `computed` signals off the form model: per-line amount (`qty × rate − discount`), subtotal, tax lines (grouped per rate slab), round-off, gross total, HSN tax summary, and amount-in-words. No derived value is a form input.
3. **GST rate per HSN (central & state independent).** A user-managed HSN rate table holds `{ hsn, cgstRatePct, sgstRatePct }` (matching the original Android app). Line items are goods-only (no rate); each item's tax uses its HSN's rate. CGST and SGST are entered separately, so they need not be equal. The totals block shows the **aggregate** CGST + SGST amounts (effective, not per slab); the per-HSN breakdown lives in the HSN summary table. **Round Off** is user-overridable (blank = auto whole-rupee rounding).
4. **Tax is CGST + SGST** (rate/2 each), always — matching the original Android app. (An inter-state → IGST branch was built and then **removed at the user's request** to match the original; state-code / place-of-supply logic is out of scope.)
5. **Signatory / declaration block.** Static boilerplate — "for &lt;Company&gt;" and "Authorised Signatory" — plus one editable declaration line. No image signature.
6. **Persist company + settings** in `localStorage`, surfaced in a **Settings view**:
   - Company (seller): name, address, GSTIN, state, state code.
   - Toggle: *autofill company into every new note*.
   - Toggle: *show HSN tax summary on the note* (the old `includeHsn` flag).
7. **Trimmed field set (scope B).** Keep: credit-note number, date, reason/notes, original invoice number + date, buyer order number + date, terms of delivery. Collapse behind an optional **"More details"** section (or drop): mode of payment, supplier's ref, other ref, dispatch document number, delivery note + date, dispatch through, destination.

## Data model (shape)

```
CreditNote
  meta:     creditNoteNumber, date, reason, originalInvoiceNo, originalInvoiceDate
  seller:   name, address[], gstin, state, stateCode      (from localStorage if autofill)
  buyer:    name, address[], gstin, state, stateCode
  items[]:  description, hsn, gstRate%, qty, unit, rate(price), discountPct   → amount (derived)
  optional: buyerOrderNo, buyerOrderDate, termsOfDelivery, declaration, + collapsed ref fields
  derived:  subtotal, taxLines (CGST/SGST, grouped per rate slab),
            roundOff, grossTotal, grossTotalInWords, hsnSummary[]
```

`Party` (seller/buyer) is one reusable shape. `items` is a signal `FormArray`-equivalent — the primary signal-forms exercise.

## Views / routes

- **Editor** (default route) — the mobile-first form.
- **Note** — the A4 rendered credit note; the print target.
- **Settings** — company details + the two toggles.

Routed navigation, with a GitHub-Pages-safe strategy (hash routing or `404.html` fallback) — the builder picks.

## Coding conventions (non-negotiable)

1. **No excessive comments.** Code should read as if a human wrote it — clear names and structure carry the meaning. Comment only the non-obvious *why*, never narrate the *what*.
2. **Readability wins over cleverness.** Prefer the clearer form unless performance has a clear, measured advantage — and then say why in a short comment.
3. **Strict TypeScript, no `any`.** `any` is banned everywhere. Use real types, generics, `unknown` + narrowing, or discriminated unions. Enable `strict` (and `noImplicitAny`) in `tsconfig`.

## What's left to the builder

- Exact signal-forms API usage — pull current angular.dev docs.
- Money representation (integer paise vs a small decimal lib) and rounding mode for "Round Off".
- Number-to-words implementation for **Indian numbering** (lakh / crore) — library or hand-rolled.
- GSTIN and state-code **validators** (format checks).
- Styling approach — plain Angular + CSS, or Tailwind (author had earlier interest in styling/layout craft).
- GitHub Pages routing strategy (hash vs `404.html`) and a **GitHub Actions** workflow to build and deploy.
- Print overflow: no hard cap on item count; print CSS allows the table to flow onto a second page for very long notes. Design for the typical ~10–15 items on one A4 page.
