# Plan: Issue #1 — Trip postcard

Issue: https://github.com/niki-projects/island-hopper/issues/1

## Clarification answers

- **Emoji line and screen readers** (the issue's only [NEEDS CLARIFICATION]): the user decided the emoji line is
  decoration for screen readers, so it is rendered with `aria-hidden="true"`. The emojis **are** kept in the text
  that **Copy postcard** puts on the clipboard.

## Functional requirements → implementation

| FR | Implementation |
| --- | --- |
| FR-1 **Write my postcard** shown when the trip has ≥ 1 stop | `TripPanel` renders a `Write my postcard` button (disclosure, `aria-expanded` / `aria-controls`) only when `trip.length > 0`. |
| FR-2 Postcard content and order | New pure function `postcardLines(destinations)` in `src/lib/postcard.ts` returns the four lines: `Greetings from Cyprus!`, names joined by ` → `, emojis joined with no separator, and the sign-off `N stops, 0 regrets.` / `1 stop, 0 regrets.` (reusing `formatStopCount`). `postcardText` joins them with `\n`. New `Postcard` component renders the heading (`h3`), the route, the emoji line (`aria-hidden`) and the sign-off. |
| FR-3 Always reflects the current trip | The postcard is derived from the `trip` prop on every render; it has no state of its own. Only the open/closed flag is state, held in `TripPanel`. When the trip becomes empty the flag is reset to closed during render, so the postcard closes and does not reopen when a stop is added again. |
| FR-4 **Copy postcard** | Button in `Postcard` calls `navigator.clipboard.writeText(postcardText(...))`. On success it announces `Postcard copied.`; if the API is missing or the promise rejects it announces `Couldn't copy. Select the text and copy it yourself.` Announcements go through the existing `role="status"` live region in `App` via a new `onAnnounce` prop. If the same message is announced twice in a row, `App` appends a non-breaking space so the live region text changes and is announced again (edge case). |
| FR-5 Not saved between visits | The open flag is plain React state (`useState(false)`), never written to `localStorage`. The trip itself keeps using the existing storage. |

Non-functional: no new dependencies or network requests; visible focus comes from the existing `.button` /
`:focus-visible` styles; the route line uses `overflow-wrap: anywhere` so long routes wrap at 320 px.

## Files

| File | Change | Why |
| --- | --- | --- |
| `src/lib/postcard.ts` | new | Pure postcard text logic, unit-testable. |
| `src/components/Postcard.tsx` | new | Postcard UI and Copy button. |
| `src/components/TripPanel.tsx` | modify | Write my postcard button, open state, closing on empty trip. |
| `src/App.tsx` | modify | `announce` helper for the status live region, passed to `TripPanel`. |
| `src/index.css` | modify | Postcard styles, wrapping at 320 px. |
| `tests/unit/postcard.test.ts` | new | Text logic (AC 2). |
| `tests/component/Postcard.test.tsx` | new | Panel behaviour, updates, copy success/failure, accessibility (AC 1–6). |
| `tests/e2e/postcard.spec.ts` | new | Real browser: clipboard, reload, keyboard only, 320 px (AC 3–6). |
| `tests/evidence/issue-1.spec.ts` | new | Runtime walkthrough with screenshots and video. |

## Acceptance criteria → verification

| AC | Verification |
| --- | --- |
| 1 Button hidden for empty trip, shown with ≥ 1 stop | Component test `Postcard.test.tsx` ("only offers Write my postcard when the trip has a stop"); runtime screenshots. |
| 2 Exact example text; one-stop sign-off | Unit tests in `postcard.test.ts`; component test checks rendered lines; e2e checks clipboard text equals the example. |
| 3 Updates on add/remove/reorder; closes when empty | Component test ("updates the open postcard..." and "closes the postcard when the trip becomes empty"). |
| 4 Copy success and failure messages | Component tests with a mocked clipboard (success, rejection, missing API, repeated press); e2e test reads the real clipboard in Chromium. |
| 5 Reload closes the postcard, keeps the trip | e2e test `postcard.spec.ts` ("is closed after a reload..."). |
| 6 Keyboard only, 320 px, accessible names, heading | e2e keyboard test and 320 px test (no horizontal scroll with all six stops); component test checks heading and emoji line `aria-hidden`; runtime screenshots at 320 px. |
| 7 Existing tests pass, new tests, verify passes | `npm run verify` output in `.verification/issue-1/verify.log`. |
