# Code Walkthrough: Mirai Deadlines

A plain-English guide to every file in the project, written for a viva.

## `public/index.html`
- **What it does:** Defines the web page structure: the Alerts card, the "Post a deadline" form, and the Pending list, and loads the manifest, CSS, and four page scripts.
- **When it runs:** When the browser loads the site.
- **What breaks if removed:** There is no page to open (`404` or blank site), and none of the scripts or styles load.

## `public/styles.css`
- **What it does:** Styles the page for mobile and desktop: card layout, form inputs, buttons, and color-coded borders and badges for Overdue (red), Due today (orange), and Due soon (yellow).
- **When it runs:** Applied by the browser as soon as `index.html` loads.
- **What breaks if removed:** The app still functions, but looks like unstyled plain text, and `[hidden]` elements may show up before scripts toggle them.

## `public/config.js`
- **What it does:** Stores the Firebase project keys (`firebaseConfig`), the class passcode (`CLASS_PASSCODE`), the daily summary hour (`SUMMARY_HOUR = 8`), and the reminder window (`REMINDER_HOURS_BEFORE = 3`).
- **When it runs:** Loaded as a module when `storage.js`, `form.js`, and `reminders.js` start.
- **What breaks if removed:** The app cannot connect to Firebase, validate the passcode, or know when to send summaries and reminders.

## `public/logic.js`
- **What it does:** Holds the pure rules with no browser or Firebase dependencies: `badgeFor`, `summaryCounts`, `pendingSorted`, `inReminderWindow`, `localDayKey`, and `validateDeadline`.
- **When it runs:** Imported by `form.js`, `list.js`, `reminders.js` in the browser, and by `tests/logic.test.js` in Node.
- **What breaks if removed:** Form validation, sorting, badges, reminder timing, and the logic unit tests all fail.

## `public/storage.js`
- **What it does:** Connects to Firebase Firestore and exports `saveDeadline` (writes a new deadline with `subject`, `title`, `dueAt`, `note`) and `watchDeadlines` (listens for live database updates).
- **When it runs:** Loaded at startup by `form.js`, `list.js`, and `reminders.js`, and called whenever someone posts or when data changes.
- **What breaks if removed:** Deadlines cannot be saved to or loaded from the shared Firestore database.

## `public/form.js`
- **What it does:** Listens for form submission, checks fields and the class passcode using `validateDeadline`, calls `saveDeadline`, clears the form (keeping the passcode), and displays success or error messages.
- **When it runs:** Loaded at startup and runs whenever the user taps "Post deadline".
- **What breaks if removed:** Submitting the form reloads the page instead of saving to Firestore, so users cannot post deadlines.

## `public/list.js`
- **What it does:** Watches Firestore deadlines, hides IDs saved in `localStorage` (`mirai.completed`), sorts the rest earliest-first, draws each card with its urgency badge, handles "Mark as completed", and refreshes every minute.
- **When it runs:** Loaded at startup, on every Firestore update, on button click, and every 60 seconds.
- **What breaks if removed:** The Pending list stays empty and users cannot mark deadlines as completed.

## `public/alerts.js`
- **What it does:** Registers the service worker, checks browser/iPhone Home Screen support, updates the Alerts card status, handles "Turn on alerts" and "Send a test alert", and exports `showAlert`.
- **When it runs:** Loaded at startup and runs when the user taps the alert or test buttons, or when `reminders.js` triggers `showAlert`.
- **What breaks if removed:** Users cannot grant notification permission or send test alerts, and `reminders.js` cannot display notifications.

## `public/reminders.js`
- **What it does:** Watches deadlines and runs `checkReminders` every 30 seconds while the page is open to send the 8:00 AM daily summary (`mirai.summarySentOn`) and one-time 3-hour reminders (`mirai.reminded`).
- **When it runs:** Loaded at startup, on Firestore updates, and every 30 seconds via `setInterval`.
- **What breaks if removed:** Automatic daily summaries and 3-hour deadline reminders stop firing (manual test alerts still work).

## `public/sw.js`
- **What it does:** Runs as a background service worker so `registration.showNotification` works on Android and iPhone Home Screen apps, and focuses or opens the app when an alert is tapped.
- **When it runs:** Registered by `alerts.js` and woken by the browser when showing or clicking a notification.
- **What breaks if removed:** `navigator.serviceWorker.ready` never resolves, so notifications and notification-click handling stop working.

## `public/manifest.json`
- **What it does:** Tells phones the app's name ("Mirai Deadlines"), start URL, colors, and `standalone` display mode so it can be installed to the Home Screen.
- **When it runs:** Read by the browser when loading `index.html` or installing the web app.
- **What breaks if removed:** The site cannot install properly as a standalone Home Screen app, which breaks alert support on iPhones.

## `firestore.rules`
- **What it does:** Enforces server-side Firestore rules: anyone can read deadlines, anyone can create a deadline only if it has the exact four fields within length/type limits, and nobody can edit or delete documents from the app.
- **When it runs:** Deployed to Firebase and evaluated by Firestore on every database read or write.
- **What breaks if removed:** Security rules cannot be deployed or verified, leaving the database either locked down or unprotected against invalid data, edits, and deletes.

## `tests/` (`logic.test.js` and `project.test.js`)
- **What it does:** Runs 19 automated Node checks: 13 tests for badges, sorting, validation, and reminder windows, plus 6 tests verifying all required files, script tags, Firebase config, rules, and absence of placeholders.
- **When it runs:** Manually on the command line when you run `npm test`.
- **What breaks if removed:** The live app still works for users, but you lose automated verification before deploying changes.
