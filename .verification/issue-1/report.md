# Verification report: Issue #1

**🏝️ Trip postcard: send greetings from your island hop**: https://github.com/niki-projects/island-hopper/issues/1

Branch: `issue-1`. Plan: [plan.md](plan.md). Tasks: [tasks.md](tasks.md).

Clarification decided by the user: the emoji line is decorative for screen readers (`aria-hidden="true"`), and the emojis stay in the copied text.

## Acceptance criteria

| # | Criterion | Result | Evidence type | Evidence |
| --- | --- | --- | --- | --- |
| 1 | An empty trip has no **Write my postcard** button. With at least one stop, the button appears in My Trip. | Met | test, runtime | `tests/component/Postcard.test.tsx` › "only offers Write my postcard when the trip has a stop". `tests/e2e/postcard.spec.ts` › "write, update and copy a postcard" (starts by checking the button is absent). Screenshots `01-empty-trip-no-button-*.png` and `02-button-appears-*.png`. |
| 2 | Nicosia, Troodos, Paphos shows the example line by line. A one-stop trip ends with **1 stop, 0 regrets.** | Met | test, runtime | `tests/unit/postcard.test.ts` › "matches the example in the issue line by line" and "uses the singular sign-off for a one-stop trip". `Postcard.test.tsx` › "shows the example postcard line by line, with a heading" and "uses the singular sign-off for a one-stop trip". e2e "write, update and copy a postcard" checks the rendered lines and the clipboard. Screenshot `03-postcard-example-*.png`. |
| 3 | The open postcard updates straight away when stops are added, removed or reordered, and closes when the trip becomes empty. | Met | test, runtime | `Postcard.test.tsx` › "updates the open postcard when stops are added, removed or reordered" and "closes the postcard when the trip becomes empty". e2e "write, update and copy a postcard" (reorder, then remove every stop). Screenshot `05-postcard-updates-*.png`. |
| 4 | **Copy postcard** puts the text on the clipboard and shows **Postcard copied.** If copying fails, it shows **Couldn't copy. Select the text and copy it yourself.** | Met | test, runtime | `Postcard.test.tsx` › "copies the postcard text, emojis included, and announces it", "explains what to do when copying fails" (`writeText` rejects), "explains what to do when there is no clipboard" and "announces the message again when Copy postcard is pressed twice". The e2e tests read back the real Chromium clipboard. Screenshot `04-postcard-copied-*.png`. |
| 5 | After a reload the postcard is closed and the trip is still there. | Met | test, runtime | `tests/e2e/postcard.spec.ts` › "the postcard is closed after a reload, and the trip is still there". Screenshot `07-after-reload-*.png`. |
| 6 | The postcard can be opened and copied with a keyboard alone and at 320 px wide. Buttons have clear accessible names and the postcard has a heading. | Met | test, runtime | e2e "the postcard can be opened and copied with the keyboard only" (Tab and Enter only). e2e "at 320 CSS pixels wide › a six-stop postcard fits without horizontal scrolling and can be copied". Every test finds the buttons by their role and accessible name. The component test checks the `h3` heading and that the emoji line is `aria-hidden`. Screenshots `*-small-screen.png`, including `06-six-stops-small-screen.png`. |
| 7 | Existing tests still pass, new tests cover the postcard, and `npm run verify` passes. | Met | static, test | `verify.log`: lint (lines 6–7) and `tsc -b` (lines 10–11) report no errors. Line 21 `Test Files  5 passed (5)`, line 22 `Tests  53 passed (53)`, line 56 `8 passed` (Playwright: the 4 existing tests and 4 new ones). The command exited 0. |

Edge cases from the issue: six stops fit at 320 px and the route wraps (e2e 320 px test and `06-six-stops-small-screen.png`). Pressing Copy twice announces the message again (component test above).

## Files changed

- `src/lib/postcard.ts` (new): postcard lines and text, and the status messages
- `src/components/Postcard.tsx` (new): postcard UI and the **Copy postcard** button
- `src/components/TripPanel.tsx`: **Write my postcard** disclosure button, open state that isn't saved, closes when the trip is empty
- `src/App.tsx`: `announce()` sends messages to the status live region, and changes the text slightly when a message repeats so it is announced again
- `src/index.css`: postcard styles, with `overflow-wrap: anywhere` so long routes wrap
- `tests/unit/postcard.test.ts`, `tests/component/Postcard.test.tsx`, `tests/e2e/postcard.spec.ts` (new)
- `tests/evidence/issue-1.spec.ts` (new): runtime walkthrough
- `.verification/issue-1/`: plan, tasks, this report, `verify.log`, `evidence.log`, screenshots, videos

## Commands run

- `gh issue view 1 --json number,title,body,url`
- `git status`, then baseline `npm run verify` (passed before any change)
- `git switch -c issue-1`
- `npm run lint`, `npm run typecheck`, `npm run test` while developing
- `npm run verify > .verification/issue-1/verify.log 2>&1`. Attempt 1 failed: the two e2e tests that read the real clipboard got CRLF line endings back on Windows. Their clipboard reads now normalise `\r\n` to `\n`, and the app itself writes `\n`. Attempt 2 passed.
- `npm run evidence -- tests/evidence/issue-1.spec.ts > .verification/issue-1/evidence.log 2>&1` (both runs passed)

## Not verified / limitations

- No real screen reader was used. Announcements and the hidden emoji line were checked through the DOM (`role="status"` text, `aria-hidden`), not by listening to the output.
- The "copy fails" path was tested with a mocked clipboard in jsdom (a rejected `writeText` and a missing `navigator.clipboard`), not by denying the permission in a real browser.
- Only Chromium was tested, as the project's Playwright config only covers Chromium.
