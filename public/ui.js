// Page chrome: the dark-mode toggle, the status chip, and the "Next up" countdown.
// It reads the pending list that list.js publishes, so it never talks to Firestore itself.
import { badgeFor } from "./logic.js";

const THEME_KEY = "mirai.theme";
const THEME_COLORS = { light: "#f3f5f2", dark: "#000000" };
const COUNT_EVERY_MS = 15 * 1000;

const root = document.documentElement;
const themeButton = document.getElementById("theme-toggle");
const chip = document.getElementById("status-chip");
const chipText = document.getElementById("status-text");
const nextPanel = document.getElementById("next-panel");
const nextCount = document.getElementById("next-count");
const nextState = document.getElementById("next-state");
const nextWhat = document.getElementById("next-what");
const nextWhen = document.getElementById("next-when");

let items = null; // null until the first update arrives
let failed = false;

function setTheme(mode) {
  // Colours fade for a moment when the theme changes, then the normal rules take over again.
  root.classList.add("theme-anim");
  setTimeout(() => root.classList.remove("theme-anim"), 400);
  root.dataset.theme = mode;
  themeButton.setAttribute("aria-pressed", String(mode === "dark"));
  document.querySelector('meta[name="theme-color"]').setAttribute("content", THEME_COLORS[mode]);
  try {
    localStorage.setItem(THEME_KEY, mode);
  } catch {
    // Storage is blocked, so the choice lasts for this visit only.
  }
}

themeButton.addEventListener("click", () => {
  setTheme(root.dataset.theme === "dark" ? "light" : "dark");
});
themeButton.setAttribute("aria-pressed", String(root.dataset.theme === "dark"));

// "2 d 4 h", "3 h 05 min", "12 min", or "under a minute".
function spell(ms) {
  const minutes = Math.floor(Math.abs(ms) / 60000);
  if (minutes < 1) {
    return "under a minute";
  }
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  if (days > 0) {
    return `${days} d ${hours} h`;
  }
  if (hours > 0) {
    return `${hours} h ${String(minutes % 60).padStart(2, "0")} min`;
  }
  return `${minutes} min`;
}

function formatWhen(ms) {
  return new Date(ms).toLocaleString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit"
  });
}

function renderStatus() {
  if (failed) {
    chip.dataset.state = "error";
    chipText.textContent = "Could not load";
  } else if (items === null) {
    chip.dataset.state = "loading";
    chipText.textContent = "Connecting";
  } else {
    chip.dataset.state = "ok";
    chipText.textContent = items.length === 0 ? "All completed" : `${items.length} pending`;
  }
}

function renderNext() {
  if (failed) {
    nextPanel.dataset.state = "none";
    nextState.hidden = true;
    nextCount.textContent = "Unavailable";
    nextWhat.textContent = "Deadlines could not be loaded.";
    nextWhen.textContent = "";
    return;
  }
  if (items === null) {
    return; // still waiting for the first list
  }
  if (items.length === 0) {
    nextPanel.dataset.state = "none";
    nextState.hidden = true;
    nextCount.textContent = "All done";
    nextWhat.textContent = "All completed 🎉 Nothing is pending right now.";
    nextWhen.textContent = "";
    return;
  }

  const first = items[0];
  const nowMs = Date.now();
  nextPanel.dataset.state = badgeFor(first.dueMs, nowMs) || "none";
  nextState.hidden = false;
  nextState.textContent = first.dueMs < nowMs ? "Overdue by" : "Due in";
  nextCount.textContent = spell(first.dueMs - nowMs);
  nextWhat.textContent = `${first.subject}: ${first.title}`;
  nextWhen.dateTime = new Date(first.dueMs).toISOString();
  nextWhen.textContent = formatWhen(first.dueMs);
}

document.addEventListener("pending-change", (event) => {
  const { items: latest, status } = event.detail;
  failed = status === "error";
  items = failed ? null : latest;
  renderStatus();
  renderNext();
});

renderStatus();
setInterval(renderNext, COUNT_EVERY_MS);
