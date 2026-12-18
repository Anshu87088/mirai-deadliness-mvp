import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => readFileSync(join(root, file), "utf8");

const REQUIRED_FILES = [
  "package.json",
  "firebase.json",
  ".firebaserc",
  ".gitignore",
  "firestore.rules",
  "public/index.html",
  "public/styles.css",
  "public/manifest.json",
  "public/config.js",
  "public/logic.js",
  "public/storage.js",
  "public/form.js",
  "public/list.js",
  "public/alerts.js",
  "public/reminders.js",
  "public/sw.js",
  "public/demo.js"
];

test("all required files exist", () => {
  for (const file of REQUIRED_FILES) {
    assert.ok(existsSync(join(root, file)), `missing file: ${file}`);
  }
});

test("every script on the page exists", () => {
  const html = read("public/index.html");
  const sources = [...html.matchAll(/<script[^>]*src="([^"]+)"/g)].map((match) => match[1]);
  assert.ok(sources.length >= 4, "expected at least four script tags");
  for (const src of sources) {
    assert.ok(existsSync(join(root, "public", src)), `missing script: ${src}`);
  }
});

test("Firebase config points at project mirai-mvp-bc27c", () => {
  assert.match(read("public/config.js"), /projectId: "mirai-mvp-bc27c"/);
  assert.equal(JSON.parse(read(".firebaserc")).projects.default, "mirai-mvp-bc27c");
});

test("firebase.json deploys public/ and the security rules", () => {
  const config = JSON.parse(read("firebase.json"));
  assert.equal(config.hosting.public, "public");
  assert.equal(config.firestore.rules, "firestore.rules");
});

test("security rules limit each person to their own deadlines and block edits and deletes", () => {
  const rules = read("firestore.rules");
  assert.match(rules, /hasOnly\(\['subject', 'title', 'dueAt', 'note', 'ownerId'\]\)/);
  assert.match(rules, /allow read: if request\.auth != null && resource\.data\.ownerId == request\.auth\.uid;/);
  assert.match(rules, /allow update, delete: if false;/);
});

test("no placeholders are left in the app files", () => {
  const files = [
    "firebase.json",
    ".firebaserc",
    "public/config.js",
    "public/index.html",
    "public/logic.js",
    "public/storage.js",
    "public/form.js",
    "public/list.js",
    "public/alerts.js",
    "public/reminders.js"
  ];
  for (const file of files) {
    assert.doesNotMatch(read(file), /PASTE_|TODO|LIVE_LINK/, `placeholder left in ${file}`);
  }
});
