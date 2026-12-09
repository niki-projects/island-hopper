# Tasks: Issue #1, Trip postcard

- [x] Read the issue and get the clarification answered (emoji line hidden from screen readers, kept in the copied text)
- [x] Baseline `npm run verify` passes on `main`
- [x] Create branch `issue-1`
- [x] Write `plan.md` and `tasks.md`
- [x] Add `src/lib/postcard.ts` (builder and `postcardText`)
- [x] Add unit tests `tests/unit/postcard.test.ts`
- [x] Add `src/components/Postcard.tsx` (heading, route, `aria-hidden` emoji line, sign-off, Copy and Close buttons)
- [x] Update `TripPanel.tsx`: Write my postcard button, open state, close when the trip is empty, focus
- [x] Update `App.tsx`: clipboard copy, success and failure messages, `announce()` that repeats messages
- [x] Add postcard styles to `src/index.css` (wrapping at 320 px)
- [x] Add component tests to `tests/component/App.test.tsx`
- [x] Add e2e tests `tests/e2e/postcard.spec.ts` (clipboard, reload, keyboard only, 320 px)
- [x] Add evidence walkthrough `tests/evidence/issue-1.spec.ts` and run `npm run evidence`
- [x] Run `npm run verify > .verification/issue-1/verify.log`
- [x] Write `.verification/issue-1/report.md`
- [x] Commit on `issue-1`
