// Shows pending and completed deadlines. Completed means done on this device; it is stored as ids in localStorage.
// Each update is also published as a "pending-change" event, which ui.js uses for the status chip and "Next up".
import { watchDeadlines } from "./storage.js";
import { badgeFor, pendingSorted } from "./logic.js";

const COMPLETED_KEY = "mirai.completed";
const BADGE_TEXT = { overdue: "Overdue", today: "Due today", soon: "Due soon" };
const REFRESH_EVERY_MS = 60 * 1000;

const list = document.getElementById("pending-list");
const emptyMessage = document.getElementById("empty-message");
const doneList = document.getElementById("done-list");
const doneSection = document.getElementById("done");
const doneNavLink = document.getElementById("nav-done");

let deadlines = [];
const seen = { pending: new Set(), done: new Set() }; // ids already drawn, so only new cards animate in

function readCompleted() {
  try {
    return JSON.parse(localStorage.getItem(COMPLETED_KEY)) || [];
  } catch {
    return [];
  }
}

function writeCompleted(ids) {
  localStorage.setItem(COMPLETED_KEY, JSON.stringify(ids));
}

function markCompleted(id) {
  const completed = readCompleted();
  if (!completed.includes(id)) {
    completed.push(id);
  }
  writeCompleted(completed);
  render();
}

function restore(id) {
  writeCompleted(readCompleted().filter((value) => value !== id));
  render();
}

function announce(items, status) {
  document.dispatchEvent(new CustomEvent("pending-change", { detail: { items, status } }));
}

function formatDay(ms) {
  return new Date(ms).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
}

function formatClock(ms) {
  return new Date(ms).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
}

function buildCard(item, nowMs, done) {
  const badge = done ? null : badgeFor(item.dueMs, nowMs);
  const card = document.createElement("li");
  card.className = done ? "item item-done" : badge ? `item item-${badge}` : "item";
  card.dataset.tilt = "";
  const bucket = done ? seen.done : seen.pending;
  if (!bucket.has(item.id)) {
    bucket.add(item.id);
    card.classList.add("is-new");
  }

  const when = document.createElement("div");
  when.className = "when";
  const day = document.createElement("span");
  day.className = "when-day";
  day.textContent = formatDay(item.dueMs);
  const clock = document.createElement("time");
  clock.className = "when-time";
  clock.dateTime = new Date(item.dueMs).toISOString();
  clock.textContent = formatClock(item.dueMs);
  when.append(day, clock);

  const body = document.createElement("div");

  const top = document.createElement("div");
  top.className = "item-top";
  const subject = document.createElement("span");
  subject.className = "subject";
  subject.textContent = item.subject;
  top.append(subject);
  if (done || badge) {
    const tag = document.createElement("span");
    tag.className = done ? "badge badge-done" : `badge badge-${badge}`;
    tag.textContent = done ? "Completed" : BADGE_TEXT[badge];
    top.append(tag);
  }

  const title = document.createElement("h3");
  title.textContent = item.title;
  body.append(top, title);

  if (item.note) {
    const note = document.createElement("p");
    note.className = "note";
    note.textContent = item.note;
    body.append(note);
  }

  const actions = document.createElement("div");
  actions.className = "item-actions";
  const button = document.createElement("button");
  button.type = "button";
  button.className = "done";
  const hint = document.createElement("p");
  hint.className = "hint";
  if (done) {
    button.textContent = "Move back to pending";
    button.addEventListener("click", () => restore(item.id));
    hint.textContent = "Use this if you marked it by mistake.";
  } else {
    button.textContent = "Mark as completed";
    button.addEventListener("click", () => markCompleted(item.id));
    hint.textContent = "Tap when done. It leaves this list.";
  }
  actions.append(button, hint);
  body.append(actions);

  card.append(when, body);
  return card;
}

function render() {
  const nowMs = Date.now();
  const completed = readCompleted();

  const items = pendingSorted(deadlines, completed);
  list.replaceChildren(...items.map((item) => buildCard(item, nowMs, false)));
  emptyMessage.hidden = items.length > 0;

  const done = deadlines
    .filter((item) => completed.includes(item.id))
    .sort((a, b) => a.dueMs - b.dueMs);
  doneList.replaceChildren(...done.map((item) => buildCard(item, nowMs, true)));
  // With nothing completed, the Completed section and its link are hidden instead of showing an empty message.
  doneSection.hidden = done.length === 0;
  doneNavLink.hidden = done.length === 0;

  announce(items, "ok");
}

watchDeadlines(
  (items) => {
    deadlines = items;
    render();
  },
  (error) => {
    console.error(error);
    emptyMessage.textContent = "Could not load deadlines. Refresh the page or check your internet connection.";
    emptyMessage.classList.remove("empty-done");
    emptyMessage.hidden = false;
    announce([], "error");
  }
);

// Redraw every minute, so "Due soon" and "Overdue" stay correct while the page is open.
setInterval(render, REFRESH_EVERY_MS);
