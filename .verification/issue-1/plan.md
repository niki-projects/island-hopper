# Plan: Issue #1, Trip postcard

Issue: [🏝️ Trip postcard: send greetings from your island hop](https://github.com/niki-projects/island-hopper/issues/1)

## Clarification answers

| Question | Answer (from the user) |
| --- | --- |
| Should screen readers read out the emoji line, or skip it as decoration? | **Skip it as decoration.** The emoji line is marked `aria-hidden="true"`. The emojis stay in the copied postcard text. |

## Approach per functional requirement

- **FR-1: Write my postcard action.** `TripPanel` renders a **Write my postcard** button whenever `trip.length > 0`, next to the existing **Reset trip** button. It is hidden while the postcard is open, because the postcard then has its own **Close postcard** button.
- **FR-2: Postcard content.** A new pure module, `src/lib/postcard.ts`, builds the postcard from the ordered stops (`{ name, emoji }`). It returns the heading (`Greetings from Cyprus!`), the route (names joined by ` → `), the emojis (joined with no separator) and the sign-off (`formatStopCount(n) + ", 0 regrets."`, so `1 stop, 0 regrets.` for one stop). It also has `postcardText()`, which joins those four lines with `\n`. A new `Postcard` component renders them: an `h3` heading, the route paragraph, the emoji paragraph with `aria-hidden="true"` (the clarification answer), and the sign-off paragraph.
- **FR-3: Always current.** The postcard is derived from `trip` on every render and has no state of its own. Only the open/closed flag is state. `TripPanel` closes the postcard as soon as the trip is empty, adjusting state during render as React recommends, so it stays closed when stops are added again.
- **FR-4: Copy postcard.** `Postcard` has a **Copy postcard** button. `App.handleCopyPostcard` builds the text from the trip and calls `navigator.clipboard.writeText`. On success it announces **Postcard copied.** If the clipboard API is missing or the call rejects, it announces **Couldn't copy. Select the text and copy it yourself.** Announcements go to the existing `role="status"` region. A small `announce()` helper appends or removes a trailing no-break space when the message is the same as the current one, so pressing **Copy postcard** twice changes the live region and the message is read again (edge case).
- **FR-5: Not saved.** The open/closed flag is plain React state in `TripPanel` and is never written to `localStorage`. After a reload the postcard is closed and the trip comes back from storage as before.

## Accessibility and layout

- The postcard is a `section` labelled by its `h3` heading. When it opens, focus moves to that heading (`tabIndex={-1}`), so keyboard and screen-reader users land on it. **Close postcard** returns focus to **Write my postcard**.
- The buttons use the existing `.button` styles: a 44 px minimum height and visible focus.
- The route and emoji lines use `overflow-wrap: anywhere` so long routes wrap at 320 px instead of overflowing.
- No new runtime dependencies and no network requests.

## Files

| File | Change | Why |
| --- | --- | --- |
| `src/lib/postcard.ts` | new | Pure postcard builder (FR-2), easy to unit test |
| `src/components/Postcard.tsx` | new | Renders the postcard and its Copy and Close buttons (FR-2, FR-4, a11y) |
| `src/components/TripPanel.tsx` | modify | Write my postcard button, open/closed state, closes when the trip is empty, focus handling (FR-1, FR-3, FR-5) |
| `src/App.tsx` | modify | Clipboard copy and status messages, plus the `announce()` helper for repeated messages (FR-4) |
| `src/index.css` | modify | Postcard styles and wrapping at 320 px |
| `tests/unit/postcard.test.ts` | new | Unit tests for the builder |
| `tests/component/App.test.tsx` | modify (add tests only) | Component tests for criteria 1–4 and 6 |
| `tests/e2e/postcard.spec.ts` | new | Browser tests for the real clipboard, reload, keyboard only and 320 px |
| `tests/evidence/issue-1.spec.ts` | new | Runtime walkthrough with screenshots and video |

## Acceptance criteria → verification

| # | Criterion | Verification |
| --- | --- | --- |
| 1 | No button when the trip is empty; the button appears with at least one stop | Component test `postcard: Write my postcard appears only when the trip has stops`, plus a runtime screenshot |
| 2 | The exact example line by line; one-stop sign-off | Unit tests in `tests/unit/postcard.test.ts` (example text and singular sign-off), plus the component test `postcard: shows the example postcard line by line` and the one-stop test |
| 3 | Updates on add, remove and reorder; closes when the trip is empty | Component tests `postcard: updates straight away...` and `postcard: closes when the trip becomes empty` |
| 4 | Copy puts the text on the clipboard and announces **Postcard copied.**; failure message | Component tests for success (reads the user-event clipboard stub), failure (mocked rejection) and repeated announcement; e2e `copies the postcard to the real clipboard` (Chromium clipboard permissions) |
| 5 | Reload closes the postcard and keeps the trip | e2e `the postcard is closed after a reload and the trip is kept` |
| 6 | Keyboard only and 320 px; accessible names; heading | e2e `the postcard can be opened and copied with the keyboard only` and `at 320 px wide, a six-stop postcard fits and can be copied`; component test that checks the heading, button names and the emoji line's `aria-hidden` |
| 7 | Existing tests pass, new tests, `npm run verify` passes | `.verification/issue-1/verify.log` |
