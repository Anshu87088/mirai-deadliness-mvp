// Shows the pending deadlines and lets you mark them as completed on this device.
import { watchDeadlines } from "./storage.js";
import { pendingSorted } from "./logic.js";

const COMPLETED_KEY = "mirai.completed";
const list = document.getElementById("pending-list");
const emptyMessage = document.getElementById("empty-message");

let deadlines = [];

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

function formatDue(ms) {
  return new Date(ms).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

function buildCard(item) {
  const card = document.createElement("li");
  card.className = "item";

  const top = document.createElement("div");
  top.className = "item-top";
  const subject = document.createElement("span");
  subject.className = "subject";
  subject.textContent = item.subject;
  top.append(subject);

  const title = document.createElement("h3");
  title.textContent = item.title;

  const due = document.createElement("p");
  due.className = "subtle";
  due.textContent = `Due ${formatDue(item.dueMs)}`;

  card.append(top, title, due);

  if (item.note) {
    const note = document.createElement("p");
    note.className = "note";
    note.textContent = item.note;
    card.append(note);
  }

  const button = document.createElement("button");
  button.type = "button";
  button.className = "done";
  button.textContent = "Mark as completed";
  button.addEventListener("click", () => markCompleted(item.id));

  const hint = document.createElement("p");
  hint.className = "hint";
  hint.textContent = "Tap when done. It leaves this list.";

  card.append(button, hint);
  return card;
}

function render() {
  const items = pendingSorted(deadlines, readCompleted());
  list.replaceChildren(...items.map((item) => buildCard(item)));
  emptyMessage.hidden = items.length > 0;
}

watchDeadlines(
  (items) => {
    deadlines = items;
    render();
  },
  (error) => {
    console.error(error);
    emptyMessage.textContent = "Could not load deadlines. Check the Firebase setup.";
    emptyMessage.hidden = false;
  }
);
