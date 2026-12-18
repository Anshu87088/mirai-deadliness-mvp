// Shows the pending deadlines with badges, and lets you mark them as completed on this device.
// Each update is also published as a "pending-change" event, which ui.js uses for the status chip and "Next up".
import { watchDeadlines } from "./storage.js";
import { badgeFor, pendingSorted } from "./logic.js";

const COMPLETED_KEY = "mirai.completed";
const BADGE_TEXT = { overdue: "Overdue", today: "Due today", soon: "Due soon" };
const REFRESH_EVERY_MS = 60 * 1000;

const list = document.getElementById("pending-list");
const emptyMessage = document.getElementById("empty-message");

let deadlines = [];
const seen = new Set(); // ids already drawn, so only new items animate in

function readCompleted() {
  try {
    return JSON.parse(localStorage.getItem(COMPLETED_KEY)) || [];
  } catch {
    return [];
  }
}

function markCompleted(id) {
  const completed = readCompleted();
  if (!completed.includes(id)) {
    completed.push(id);
  }
  localStorage.setItem(COMPLETED_KEY, JSON.stringify(completed));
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

function buildCard(item, nowMs) {
  const badge = badgeFor(item.dueMs, nowMs);
  const card = document.createElement("li");
  card.className = badge ? `item item-${badge}` : "item";
  if (!seen.has(item.id)) {
    seen.add(item.id);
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
  if (badge) {
    const tag = document.createElement("span");
    tag.className = `badge badge-${badge}`;
    tag.textContent = BADGE_TEXT[badge];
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
  button.textContent = "Mark as completed";
  button.addEventListener("click", () => markCompleted(item.id));
  const hint = document.createElement("p");
  hint.className = "hint";
  hint.textContent = "Tap when done. It leaves this list.";
  actions.append(button, hint);
  body.append(actions);

  card.append(when, body);
  return card;
}

function render() {
  const nowMs = Date.now();
  const items = pendingSorted(deadlines, readCompleted());
  list.replaceChildren(...items.map((item) => buildCard(item, nowMs)));
  emptyMessage.hidden = items.length > 0;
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
    emptyMessage.hidden = false;
    announce([], "error");
  }
);

// Redraw every minute, so "Due soon" and "Overdue" stay correct while the page is open.
setInterval(render, REFRESH_EVERY_MS);
