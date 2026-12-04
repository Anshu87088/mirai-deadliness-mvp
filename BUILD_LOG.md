# Build Log: Mirai Deadlines

## How this was built

Google Antigravity wrote the code from step-by-step prompts. Claude wrote the prompts and these documents. The student runs each step, tests each feature on a phone, and completes the open items below.

## Commits

Each commit is one step of the build.

| Date | Commit | Message |
|---|---|---|
| 2026-12-04 | bce19bd | chore: repository setup |
| 2026-12-04 | 3f97c45 | feat: project scaffold and static page |
| 2026-12-04 | 1816f8e | feat: deadline rules with automated tests |
| 2026-12-04 | 8c9d326 | feat: Firestore data layer and security rules |
| 2026-12-04 | bfdb71f | feat: post a deadline with class passcode |
| 2026-12-04 | 6ba9374 | feat: pending list with mark as completed |
| 2026-12-04 | 8af99be | feat: due today, due soon, and overdue badges |
| 2026-12-04 | a5693a8 | feat: alert permission, service worker, and test alert |
| 2026-12-04 | dcf14cb | feat: 8 AM summary and 3-hour reminders |
| 2026-12-04 | 34e9909 | test: project self-check |
| 2026-12-04 | 1129978 | docs: README, product brief, implementation plan, and feature checklist |

## Problems and fixes

| Date | Problem | Fix |
|---|---|---|
| 2026-12-02 | `npm install -g firebase-tools` failed with EACCES (permission denied) on the system npm folder. | Set npm's global folder to `~/.npm-global` and added it to PATH. No admin password needed. |
| 2026-12-02 | The Firebase console has no Build menu, so the menu paths in our earlier guide did not match the screen. | Used Databases and storage, then Firestore; and Hosting and serverless, then Hosting. |
| 2026-12-02 | The earlier repository (Mirai-deadlines-mvp) had setup commits and a product brief from an earlier attempt. | Decided to rebuild from scratch in a new repository. |
| 2026-12-04 | Alerts need a server to run while the app is closed, and a server needs the paid Blaze plan. | Alerts run only while the page is open. The app stays on the free plan, and the README says so. |

## Open items

- [ ] Interview findings (U1 to U5) in PRODUCT_BRIEF.md, if the brief still has the open item.
- [ ] Check the Problem section of PRODUCT_BRIEF.md against the problem statement you wrote earlier in the course.
- [ ] Answers to the five understanding-check questions, written in your own words.
- [ ] Hallway test with classmates: note where they got stuck.
- [ ] Demo video, 2 minutes, narrated in your own voice.
- [ ] Test deadlines deleted from the Firestore console (Databases and storage, then Firestore, then Data).
