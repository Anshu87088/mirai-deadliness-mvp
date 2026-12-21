# Mirai Deadlines

A small web app for first-year students to post class deadlines, see what is still pending, and get reminded before each one is due. Built for the Product Development course at Mirai School of Technology.

**Live:** https://mirai-mvp-bc27c.web.app

## Features

- Sign in with email and password (Firebase Authentication). Each person sees only the deadlines they posted.
- Post a deadline: subject, title, due date and time, optional note (up to 200 characters).
- Pending list sorted by due time, with **Overdue**, **Due today** and **Due soon** (within 24 hours) badges.
- "Mark as completed" moves a deadline to the Completed list on that device.
- Alerts: a daily summary at 8:00 AM and a reminder 3 hours before each deadline, while the page is open.
- Demo mode with sample deadlines, no account needed.
- Dark mode.

## Tech

Plain HTML, CSS and JavaScript (ES modules), Firebase Authentication, Cloud Firestore and Firebase Hosting. No build step.

## Run the tests

```bash
npm test
```

## Deploy

```bash
npm install -g firebase-tools
firebase login
firebase deploy
```

The Firebase web config in `public/config.js` is not a secret. Access is controlled by `firestore.rules`.
