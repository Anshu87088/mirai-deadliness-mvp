# Mirai Deadlines

A small web app where students post class deadlines, see what is still pending, and get reminders.

Live app: https://mirai-mvp-bc27c.web.app

Repository: https://github.com/Anshu87088/mirai-deadliness-mvp

## What it does

1. **Post a deadline.** Subject, title, due date and time, and an optional note of up to 200 characters. Posting needs the class passcode.
2. **Pending list.** Deadlines are sorted by due time. Tap **Mark as completed** when you are done. The item leaves the list on that device.
3. **Badges.** Overdue, Due today, and Due soon (due within the next 24 hours).
4. **Daily summary alert** at 8:00 AM, while the page is open.
5. **Reminder alert** 3 hours before each open deadline, while the page is open.

## Limits

- The class passcode is a speed bump, not security. It is written in `public/config.js`, which is public on GitHub. The database rules do not check sign-in, so anyone with the app can add deadlines. The rules stop anyone from editing or deleting them.
- Alerts only work while the page is open. Alerts while the app is closed need a server, which this free-plan build does not have.
- On iPhone, alerts work only from the Home Screen app (iOS 16.4 or later).
- Completed items are saved per device. They are not shared.

## Run it on your computer

From the project folder, run:

`python3 -m http.server 8080 --directory public`

Then open http://localhost:8080 in your browser.

## Tests

`npm test`

## Deploy

`firebase deploy --only firestore:rules,hosting`

## Files

- `public/index.html` and `public/styles.css`: the page
- `public/form.js`: posting a deadline
- `public/list.js`: the pending list, badges, and completion
- `public/alerts.js`: turning alerts on, and the test alert
- `public/reminders.js`: the 8 AM summary and the 3-hour reminders
- `public/logic.js`: the rules for badges, validation, and reminder timing
- `public/storage.js`: reading and writing Firestore
- `public/config.js`: Firebase config, the passcode, and the fixed times
- `public/sw.js`: the service worker that shows alerts
- `firestore.rules`: the database rules
- `tests/`: automated tests
