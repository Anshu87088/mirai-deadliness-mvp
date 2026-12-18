// Sends the 8 AM daily summary and the 3-hour reminders, while this page is open.
import { SUMMARY_HOUR, REMINDER_HOURS_BEFORE } from "./config.js";
import { watchDeadlines } from "./storage.js";
import { localDayKey, inReminderWindow, pendingSorted, summaryCounts } from "./logic.js";
import { alertsSupported, showAlert } from "./alerts.js";

const COMPLETED_KEY = "mirai.completed";
const REMINDED_KEY = "mirai.reminded";
const SUMMARY_KEY = "mirai.summarySentOn";
const CHECK_EVERY_MS = 30 * 1000;

let deadlines = [];
let loaded = false;

function readList(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
}

// Runs one check. It takes the time as an argument, so it can be tested.
export function checkReminders(now = new Date()) {
  if (!loaded || !alertsSupported() || Notification.permission !== "granted") {
    return;
  }

  const nowMs = now.getTime();
  const pending = pendingSorted(deadlines, readList(COMPLETED_KEY));

  // Daily summary: once per day, during the SUMMARY_HOUR hour.
  const today = localDayKey(now);
  if (now.getHours() === SUMMARY_HOUR && localStorage.getItem(SUMMARY_KEY) !== today) {
    const { overdue, dueToday } = summaryCounts(pending, nowMs);
    localStorage.setItem(SUMMARY_KEY, today);
    showAlert(
      "Today's deadlines",
      `${dueToday} due today, ${overdue} overdue. Open the app for details.`,
      "summary"
    ).catch((error) => console.error(error));
  }

  // Reminders: once per deadline, when it is within REMINDER_HOURS_BEFORE hours of its due time.
  const reminded = readList(REMINDED_KEY);
  for (const item of pending) {
    if (reminded.includes(item.id) || !inReminderWindow(item.dueMs, nowMs, REMINDER_HOURS_BEFORE)) {
      continue;
    }
    reminded.push(item.id);
    localStorage.setItem(REMINDED_KEY, JSON.stringify(reminded));
    showAlert(
      `Due within ${REMINDER_HOURS_BEFORE} hours`,
      `${item.subject}: ${item.title}`,
      item.id
    ).catch((error) => console.error(error));
  }
}

watchDeadlines(
  (items) => {
    deadlines = items;
    loaded = true;
    checkReminders();
  },
  (error) => console.error(error)
);

setInterval(() => checkReminders(), CHECK_EVERY_MS);
