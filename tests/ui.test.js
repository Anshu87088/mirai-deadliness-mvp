import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const publicDir = join(dirname(fileURLToPath(import.meta.url)), "..", "public");
const read = (file) => readFileSync(join(publicDir, file), "utf8");
const scriptFiles = readdirSync(publicDir).filter((file) => file.endsWith(".js"));

test("every element a script looks up exists in index.html", () => {
  const html = read("index.html");
  for (const file of scriptFiles) {
    for (const [, id] of read(file).matchAll(/getElementById\("([^"]+)"\)/g)) {
      assert.match(html, new RegExp(`id="${id}"`), `${file} looks up #${id}, which index.html does not have`);
    }
  }
});

test("every local import points at a file that exists", () => {
  for (const file of scriptFiles) {
    for (const [, target] of read(file).matchAll(/from "\.\/([^"]+)"/g)) {
      assert.ok(existsSync(join(publicDir, target)), `${file} imports ./${target}, which does not exist`);
    }
  }
});

test("ui.js loads before list.js, so it is listening when the first list arrives", () => {
  const html = read("index.html");
  assert.ok(html.indexOf('src="ui.js"') > -1, "ui.js is not loaded");
  assert.ok(html.indexOf('src="ui.js"') < html.indexOf('src="list.js"'));
});

test("the saved theme is applied before the first paint", () => {
  assert.match(read("index.html"), /localStorage\.getItem\("mirai\.theme"\)/);
});

test("no script writes HTML from text the user typed", () => {
  for (const file of scriptFiles) {
    assert.doesNotMatch(read(file), /innerHTML|insertAdjacentHTML|outerHTML/, `${file} writes raw HTML`);
  }
});

test("the page has one main heading and a skip link", () => {
  const html = read("index.html");
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1);
  assert.match(html, /href="#main"/);
  assert.match(html, /id="main"/);
});

test("sign-in uses Firebase Authentication and keeps no password in the browser", () => {
  const auth = read("auth.js");
  assert.match(auth, /signInWithEmailAndPassword/);
  assert.match(auth, /createUserWithEmailAndPassword/);
  assert.doesNotMatch(auth, /localStorage\.setItem\([^)]*password/i);
});
