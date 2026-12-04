# Feature Checklist: Mirai Deadlines

Tick a box only after you have tested that feature on a phone.

- [ ] 1. **Post a deadline.** Subject, title, due date and time, and an optional note (200 characters at most), with the class passcode. A wrong passcode is refused.
- [ ] 2. **Pending list.** Deadlines are sorted by due time. Mark as completed removes the item on that device, and it stays removed after a reload.
- [ ] 3. **Badges.** Overdue for past due times, Due today for later today, and Due soon for the next 24 hours.
- [ ] 4. **Daily summary alert** at 8:00 AM, while the page is open.
- [ ] 5. **Reminder alert** 3 hours before each open deadline, while the page is open.

Automated checks: `npm test` covers the badge rules, validation, sorting, and reminder timing.
