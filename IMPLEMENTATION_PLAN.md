# Implementation Plan: Mirai Deadlines

## Architecture

The page loads four small modules. Each one has one job:

- `form.js` posts a deadline.
- `list.js` shows the pending list, the badges, and completion.
- `alerts.js` turns alerts on and sends the test alert.
- `reminders.js` sends the 8 AM summary and the 3-hour reminders.

Shared code:

- `logic.js` holds the pure rules: badges, sorting, validation, and reminder timing. It has no browser or Firebase code, so the tests run in Node.
- `storage.js` is the only file that talks to Firestore.
- `config.js` holds the Firebase config, the passcode, and the fixed times.
- `sw.js` is the service worker that shows alerts.

## Data

Collection: `deadlines`. Each document has four fields:

| Field | Type | Rule |
|---|---|---|
| subject | string | 1 to 60 characters |
| title | string | 1 to 120 characters |
| dueAt | timestamp | required |
| note | string | up to 200 characters, may be empty |

Stored in the browser (localStorage):

- `mirai.completed`: the ids of completed deadlines on this device.
- `mirai.reminded`: the ids that already got a 3-hour reminder.
- `mirai.summarySentOn`: the date the 8 AM summary was last sent.

## Security rules

- Read: anyone.
- Create: anyone, with only the four fields above and their sizes.
- Update and delete: nobody, from the app.

## Build order

| Prompt | What it adds |
|---|---|
| 0 | Setup: tools, Firebase CLI, Git, GitHub repository |
| 1 | Scaffold: page, styles, config, Firebase project files |
| 2 | Deadline rules and automated tests |
| 3 | Firestore data layer and security rules, deployed |
| 4 | Post a deadline with the passcode |
| 5 | Pending list and Mark as completed |
| 6 | Badges |
| 7 | Alert permission, service worker, test alert |
| 8 | 8 AM summary and 3-hour reminders |
| 9 | Self-check tests |
| 10 | Deploy and check the live link |
| 11 | README and documents |
| 12 | Build log |
| 13 | Final check |
| 14 | Optional code walkthrough |

## Testing

- Automated (`npm test`): the rules, the project files, and the page's scripts.
- Manual, on a phone: posting, completing, badges, alert permission, and reminders.

## Deployment

From the project folder: `firebase deploy --only firestore:rules,hosting`.

## Known risks and limits

- The passcode is a speed bump, and anyone can write to the database.
- Alerts run only while the page is open.
- iPhone alerts need the Home Screen app on iOS 16.4 or later.
- Test deadlines must be deleted from the Firestore console before the class uses the app.
