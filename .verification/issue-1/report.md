# Verification report: issue #1

**Issue:** 🏝️ Trip postcard: send greetings from your island hop
**Link:** https://github.com/niki-projects/island-hopper/issues/1
**Branch:** `issue-1`

All evidence below was produced in this session. `verify.log` is the full output of `npm run verify` (exit code 0).

## Acceptance criteria

| # | Criterion | Result | Evidence type | Evidence |
| --- | --- | --- | --- | --- |
| 1 | No **Write my postcard** button for an empty trip; it appears in My Trip once there is a stop | Met | test, runtime | `tests/component/Postcard.test.tsx` › *offers Write my postcard only when the trip has a stop*; `tests/e2e/postcard.spec.ts` › *writes and copies the postcard* (checks for no button first) (`verify.log` line 50: `ok 3 … writes and copies the postcard`); screenshots `01-empty-trip-no-button-*.png`, `02-button-appears-*.png` |
| 2 | Nicosia, Troodos, Paphos gives exactly the example, line by line; one stop reads **1 stop, 0 regrets.** | Met | test, runtime | `tests/unit/postcard.test.ts` › *writes the example postcard…*, *uses the singular sign-off for a one-stop trip*; `tests/component/Postcard.test.tsx` › *shows the example postcard…*, *uses the singular sign-off for one stop*; e2e *writes and copies the postcard* checks the four on-screen lines and the copied text; screenshots `03-example-postcard-*.png`, `07-one-stop-*.png` |
| 3 | An open postcard updates straight away when stops are added, removed or reordered, and closes when the trip becomes empty | Met | test, runtime | `tests/component/Postcard.test.tsx` › *updates straight away when stops are added, removed or reordered*, *closes when the trip becomes empty and stays closed when a stop is added again*, *closes after a trip reset*; screenshots `04-postcard-updates-*.png`, `08-empty-trip-postcard-closed-*.png` |
| 4 | **Copy postcard** puts the text on the clipboard and the status says **Postcard copied.**; if copying fails it says **Couldn't copy. Select the text and copy it yourself.** | Met | test, runtime | `tests/component/Postcard.test.tsx` › *copies the postcard to the clipboard and announces it, every time* (also covers the repeat-announce edge case), *explains what to do when copying fails* (clipboard `writeText` rejected); e2e *writes and copies the postcard* reads the real Chromium clipboard back; screenshot `05-postcard-copied-*.png` |
| 5 | After a reload the postcard is closed and the trip is still there | Met | test, runtime | `tests/e2e/postcard.spec.ts` › *the postcard closes on reload but the trip stays* (`verify.log` line 51); component *is not saved between visits* (only the trip key is in `localStorage`); screenshot `06-after-reload-*.png` |
| 6 | Keyboard only, or 320 px wide: can open and copy the postcard; buttons have clear accessible names; the postcard has a heading | Met | test, runtime | `tests/e2e/postcard.spec.ts` › *the postcard can be opened and copied with the keyboard only* (`verify.log` line 53), *at 320 CSS pixels wide › a six-stop postcard fits and can be copied* (no horizontal scroll, `verify.log` line 54); all tests find buttons by role and name (`Write my postcard`, `Copy postcard`, `Close postcard`) and the postcard by its heading `Greetings from Cyprus!` (h3); screenshots `09-keyboard-six-stops-*.png`, `10-keyboard-copied-*.png`; the walkthroughs ran at desktop and 320 px (`evidence.log`) |
| 7 | Existing tests still pass, new tests cover the postcard, `npm run verify` passes | Met | test, static | `verify.log`: lint (`eslint . --max-warnings 0`) and typecheck (`tsc -b`) ran with no errors; line 21–22 `Test Files 5 passed (5)` / `Tests 53 passed (53)`; line 56 `8 passed` (4 existing e2e + 4 new); `vitest-verbose.log` lists the 14 new unit and component tests by name. No existing test was changed. |

## Files changed

- `src/lib/postcard.ts` (new): pure `writePostcard()` and `postcardText()`, derived from the trip
- `src/components/Postcard.tsx` (new): the postcard, with **Copy postcard** and **Close postcard**
- `src/components/TripPanel.tsx`: **Write my postcard** button, open state (in memory only), closes when the trip empties, focus handling
- `src/App.tsx`: clipboard copy and status messages (the live region is cleared first so a repeat copy is announced again)
- `src/index.css`: postcard styles (route wraps with `overflow-wrap: anywhere`)
- `tests/unit/postcard.test.ts`, `tests/component/Postcard.test.tsx`, `tests/e2e/postcard.spec.ts` (new tests)
- `tests/evidence/issue-1.spec.ts` (walkthrough)
- `.verification/issue-1/` (this report, logs, screenshots, video)

## Commands run

- `gh issue view 1 --json number,title,body,url`
- `npm run verify` before changing anything (passed)
- `npm run verify > .verification/issue-1/verify.log 2>&1` (failed twice, then passed: see below)
- `npx vitest run --reporter=verbose > .verification/issue-1/vitest-verbose.log 2>&1`
- `npm run evidence -- tests/evidence/issue-1.spec.ts > .verification/issue-1/evidence.log 2>&1` (4 passed: 2 walkthroughs × desktop and small-screen)

Earlier failed runs: (1) two new e2e tests failed because Chromium on Windows reads the clipboard back with CRLF line endings. The test now normalises `\r\n` to `\n` before comparing; the app writes `\n`. (2) A lint error from a broken edit to that same helper, which I then fixed.

## Decisions and anything not verified

- **Open question in the issue (emoji line and screen readers):** I marked the emoji line `aria-hidden="true"` as decoration, the same way the app already treats emojis in the trip list. The route line names every stop. The copied text still includes the emojis. Please confirm or change this.
- I added a **Close postcard** button. The issue doesn't ask for one, but without it an open postcard can't be dismissed. It returns focus to **Write my postcard**.
- When the postcard opens, focus moves to its heading.
- I haven't checked a real copy failure in a browser: the failure path is only covered by a component test with a rejected `navigator.clipboard.writeText`.
- I haven't tested with a real screen reader. The repeat announcement is checked only through the DOM (the status empties, then shows the message again).
