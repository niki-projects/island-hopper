# Evidence report: Issue #1

**Issue:** [🏝️ Trip postcard: send greetings from your island hop](https://github.com/niki-projects/island-hopper/issues/1)
**Branch:** `issue-1`
**Clarification:** The emoji line is decoration. It is hidden from screen readers (`aria-hidden="true"`) and kept in the copied text, as the user decided.

## Acceptance criteria

| # | Criterion | Result | Evidence type | Evidence |
| --- | --- | --- | --- | --- |
| 1 | No **Write my postcard** button when the trip is empty; it appears in My Trip when there is at least one stop | Met | test, runtime | `tests/component/App.test.tsx` › *postcard: Write my postcard appears only when the trip has stops*; `tests/e2e/postcard.spec.ts:23` *copies the postcard to the real clipboard* checks that there is no button before any stops are added; screenshots `1-empty-trip-no-button-*.png`, `1-button-appears-*.png` |
| 2 | Nicosia, Troodos, Paphos gives exactly the example, line by line; a one-stop trip ends **1 stop, 0 regrets.** | Met | test, runtime | `tests/unit/postcard.test.ts` › *matches the example from the issue, line by line* and *uses the singular sign-off for a one-stop trip*; `tests/component/App.test.tsx` › *postcard: shows the example postcard line by line* and *postcard: a one-stop trip signs off with 1 stop*; e2e `postcard.spec.ts:23` checks the four rendered lines in Chromium; screenshot `2-example-postcard-*.png` |
| 3 | An open postcard updates at once on add, remove and reorder; it closes when the trip becomes empty | Met | test, runtime | `tests/component/App.test.tsx` › *postcard: updates straight away when stops are added, removed or reordered*, *postcard: closes when the trip becomes empty and stays closed when stops are added again* and *postcard: closes when the trip is reset*; screenshots `3-updated-after-reorder-*.png`, `3-closed-when-empty-*.png` |
| 4 | **Copy postcard** puts the text on the clipboard and announces **Postcard copied.**; on failure it announces **Couldn't copy. Select the text and copy it yourself.** | Met | test, runtime | `tests/component/App.test.tsx` › *postcard: Copy postcard puts the text on the clipboard and announces it, again on a second press* (also covers the "press twice" edge case) and *postcard: tells the user to copy it themselves when copying fails*; e2e `postcard.spec.ts:23` *copies the postcard to the real clipboard* reads Chromium's real clipboard; screenshot `4-postcard-copied-*.png` |
| 5 | After a reload the postcard is closed and the trip is still there | Met | test, runtime | e2e `postcard.spec.ts:38` *the postcard is closed after a reload and the trip is kept*; `tests/component/App.test.tsx` › *postcard: is not saved to localStorage*; screenshot `5-after-reload-*.png` |
| 6 | The postcard can be opened and copied with the keyboard only and at 320 px; buttons have clear accessible names; the postcard has a heading | Met | test, runtime | e2e `postcard.spec.ts:51` *the postcard can be opened and copied with the keyboard only*; e2e `postcard.spec.ts:78` *at 320 CSS pixels wide › a six-stop postcard fits without horizontal scrolling and can be copied*; `tests/component/App.test.tsx` › *postcard: has a heading and named buttons, gets focus, and hides the emoji line from screen readers*; walkthrough at 320 px (`*-small-screen.png`, `video/…-small-screen.webm`), including `edge-six-stops-small-screen.png` |
| 7 | Existing tests still pass, new tests cover the postcard, `npm run verify` passes | Met | static, test | `verify.log`: `eslint . --max-warnings 0` and `tsc -b` with no errors, `Test Files  4 passed (4)`, `Tests  52 passed (52)`, `8 passed (6.0s)` (4 existing and 4 new e2e tests); the command exited with 0. No existing test was changed apart from adding imports (`waitFor`, `vi`) to `App.test.tsx`. |

## Files changed

- `src/lib/postcard.ts`: new; pure postcard builder and plain-text formatter
- `src/components/Postcard.tsx`: new; postcard section with an `h3` heading, an `aria-hidden` emoji line, and **Copy postcard** and **Close postcard** buttons
- `src/components/TripPanel.tsx`: **Write my postcard** button, open/closed state (not stored), closes when the trip is empty, focus handling
- `src/App.tsx`: clipboard copy with success and failure messages; `announce()` repeats an identical message by toggling a trailing no-break space
- `src/index.css`: postcard styles; `overflow-wrap: anywhere` on the route and emoji lines
- `tests/unit/postcard.test.ts`: new
- `tests/component/App.test.tsx`: new `Trip postcard` describe block (10 tests)
- `tests/e2e/postcard.spec.ts`: new (4 tests)
- `tests/evidence/issue-1.spec.ts`: new runtime walkthrough
- `.verification/issue-1/`: `plan.md`, `tasks.md`, `verify.log`, `report.md`, `screenshots/` (16), `video/` (2)

## Commands run

- `gh issue view 1 --json number,title,body,url`
- `npm run verify` on `main` before any change (baseline, passed)
- `git switch -c issue-1`
- `npm run test`, `npm run test:e2e` (during development)
- `npm run evidence -- tests/evidence/issue-1.spec.ts` (2 passed: desktop and small-screen)
- `npm run verify > .verification/issue-1/verify.log 2>&1` (exit 0)

## Notes and limits

- The first e2e run failed because Windows' clipboard returns CRLF line endings. The app copies `\n`, but the system clipboard changes the line breaks when the text is read back. The e2e test now compares the copied text line by line. The component test still checks the exact `\n`-joined text.
- No screen reader was used. The repeated announcement and the hidden emoji line are verified through the DOM (the live-region text changes, and `aria-hidden="true"`), not by listening to a screen reader.
- The browser tests ran only in Chromium, the project's only configured browser.
