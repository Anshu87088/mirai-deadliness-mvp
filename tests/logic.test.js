import { test } from "node:test";
import assert from "node:assert/strict";
import {
  badgeFor,
  inReminderWindow,
  localDayKey,
  pendingSorted,
  summaryCounts,
  validateDeadline,
  HOUR_MS
} from "../public/logic.js";

// Local-time helper, so the tests give the same answer in any time zone.
const at = (year, month, day, hour = 0, minute = 0) =>
  new Date(year, month - 1, day, hour, minute).getTime();

const goodForm = {
  subject: " Maths ",
  title: "Assignment 3",
  date: "2026-12-05",
  time: "23:59",
  note: "",
};

test("badge is overdue when the due time has passed", () => {
  assert.equal(badgeFor(at(2026, 12, 4, 9, 59), at(2026, 12, 4, 10, 0)), "overdue");
});

test("badge is today when due later on the same calendar day", () => {
  assert.equal(badgeFor(at(2026, 12, 4, 23, 0), at(2026, 12, 4, 8, 0)), "today");
});

test("badge is soon when due within 24 hours on a different day", () => {
  assert.equal(badgeFor(at(2026, 12, 5, 21, 0), at(2026, 12, 4, 22, 0)), "soon");
});

test("no badge when more than 24 hours away on a later day", () => {
  assert.equal(badgeFor(at(2026, 12, 7, 8, 0), at(2026, 12, 4, 8, 0)), null);
});

test("localDayKey uses the local calendar date", () => {
  assert.equal(localDayKey(new Date(2026, 0, 9, 5, 0)), "2026-01-09");
});

test("summaryCounts counts overdue and due-today items, not later ones", () => {
  const now = at(2026, 12, 4, 8, 0);
  const pending = [
    { id: "a", dueMs: at(2026, 12, 4, 7, 0) },
    { id: "b", dueMs: at(2026, 12, 4, 18, 0) },
    { id: "c", dueMs: at(2026, 12, 5, 18, 0) }
  ];
  assert.deepEqual(summaryCounts(pending, now), { overdue: 1, dueToday: 1 });
});

test("pendingSorted drops completed items and sorts by due time", () => {
  const items = [
    { id: "b", dueMs: 2000 },
    { id: "a", dueMs: 1000 },
    { id: "c", dueMs: 3000 }
  ];
  assert.deepEqual(pendingSorted(items, ["c"]).map((item) => item.id), ["a", "b"]);
});

test("reminder window runs from 3 hours before the due time until the due time", () => {
  const due = at(2026, 12, 5, 12, 0);
  assert.equal(inReminderWindow(due, due - 3 * HOUR_MS - 1, 3), false);
  assert.equal(inReminderWindow(due, due - 3 * HOUR_MS, 3), true);
  assert.equal(inReminderWindow(due, due - 1, 3), true);
  assert.equal(inReminderWindow(due, due, 3), false);
});

test("validateDeadline accepts a good form and trims the text", () => {
  const result = validateDeadline(goodForm);
  assert.equal(result.error, undefined);
  assert.equal(result.value.subject, "Maths");
  assert.equal(result.value.title, "Assignment 3");
  assert.equal(result.value.note, "");
  assert.equal(result.value.dueMs, at(2026, 12, 5, 23, 59));
});

test("validateDeadline rejects an empty subject or title", () => {
  assert.ok(validateDeadline({ ...goodForm, subject: "   " }).error);
  assert.ok(validateDeadline({ ...goodForm, title: "" }).error);
});

test("validateDeadline enforces length limits: subject 60, title 120, note 200", () => {
  assert.equal(validateDeadline({ ...goodForm, subject: "s".repeat(60) }).error, undefined);
  assert.ok(validateDeadline({ ...goodForm, subject: "s".repeat(61) }).error);
  assert.equal(validateDeadline({ ...goodForm, title: "t".repeat(120) }).error, undefined);
  assert.ok(validateDeadline({ ...goodForm, title: "t".repeat(121) }).error);
  assert.equal(validateDeadline({ ...goodForm, note: "n".repeat(200) }).error, undefined);
  assert.ok(validateDeadline({ ...goodForm, note: "n".repeat(201) }).error);
});

test("validateDeadline rejects a missing date or time", () => {
  assert.ok(validateDeadline({ ...goodForm, date: "" }).error);
  assert.ok(validateDeadline({ ...goodForm, time: "" }).error);
});

test("demoDeadlines covers every badge, all in the future except one overdue", async () => {
  const { demoDeadlines } = await import("../public/logic.js");
  for (const now of [at(2026, 12, 18, 9, 0), at(2026, 12, 18, 23, 50), at(2026, 12, 31, 0, 5)]) {
    const items = demoDeadlines(now);
    assert.equal(items.length, 5);
    const badges = items.map((item) => badgeFor(item.dueMs, now));
    assert.equal(badges.filter((b) => b === "overdue").length, 1);
    assert.ok(badges.includes("today") || badges.includes("soon"));
    assert.ok(badges.includes(null));
    for (const item of items) {
      assert.equal(validateDeadline({ subject: item.subject, title: item.title, date: "2026-12-20", time: "10:00", note: item.note }).error, undefined);
    }
    assert.deepEqual(items.map((i) => i.dueMs), [...items.map((i) => i.dueMs)].sort((a, b) => a - b));
  }
});
