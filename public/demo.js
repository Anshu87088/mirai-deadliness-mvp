// Demo mode: sample deadlines that live only in this browser tab. No account and no Firebase writes.
// The flag is kept in sessionStorage, so demo mode ends when the tab is closed.
import { demoDeadlines } from "./logic.js";

const DEMO_KEY = "mirai.demo";
let items = null;

export function isDemo() {
  try {
    return sessionStorage.getItem(DEMO_KEY) === "1";
  } catch {
    return false;
  }
}

function changed() {
  document.dispatchEvent(new CustomEvent("demo-change"));
}

export function startDemo() {
  try {
    sessionStorage.setItem(DEMO_KEY, "1");
  } catch {
    // Storage is blocked, so demo mode lasts until the page is reloaded.
  }
  items = null;
  changed();
}

export function endDemo() {
  try {
    sessionStorage.removeItem(DEMO_KEY);
  } catch {
    // Nothing to clear.
  }
  items = null;
  changed();
}

export function demoItems() {
  if (items === null) {
    items = demoDeadlines(Date.now());
  }
  return items.slice();
}

export function addDemoItem({ subject, title, dueMs, note }) {
  demoItems();
  items.push({ id: `demo-new-${Date.now()}`, subject, title, dueMs, note });
  items.sort((a, b) => a.dueMs - b.dueMs);
  changed();
}
