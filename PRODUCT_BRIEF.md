# Product Brief: Mirai Deadlines

## Problem

First-year engineering students at Mirai School of Technology miss deadlines, or learn about them too late.

## Who it is for

First-year engineering students at Mirai School of Technology.

## Evidence from interviews

Open item: add the findings from the five interviews (U1 to U5). See BUILD_LOG.md.

## Solution

A web page where students post a deadline for their class, see every open deadline sorted by due time, and get reminders while the page is open. It uses Firebase Firestore for the shared list and Firebase Hosting for the website. The page is plain HTML, CSS, and JavaScript.

## Scope

Built (the five must-haves):

1. Post a deadline behind a class passcode.
2. Pending list sorted by due time, with Mark as completed.
3. Badges: Overdue, Due today, and Due soon.
4. Daily summary alert at 8:00 AM.
5. Reminder alert 3 hours before each open deadline.

Cut for this version: a weekly table, edit and delete, a missed list, teacher login, settings, a subject filter, attachments, WhatsApp and Google Calendar sharing, dark mode, personal tasks, streaks, group chat, and sync with the Mirai app.

## Key decisions

- The class passcode is a speed bump only, not security.
- The database is open for reading and for adding deadlines. The app cannot edit or delete them.
- Alerts run only while the page is open. This keeps the app on Firebase's free plan.
- Completed items are saved per device.

## How we will know it works

Each feature in FEATURE_CHECKLIST.md is tested on a phone, and the automated tests in the tests folder must pass.
