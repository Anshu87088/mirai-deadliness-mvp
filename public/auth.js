// Sign-in for this app. Accounts are kept in this browser (localStorage). Only a SHA-256 hash of the password is stored.
// This protects the screen, not the data: anyone can still read and post through Firestore. For real accounts, switch to Firebase Authentication.
const USERS_KEY = "mirai.users";
const SESSION_KEY = "mirai.session";
const DEMO = { email: "demo@mirai.local", name: "Demo student", password: "demo-pass-2026" };
const MIN_PASSWORD = 8;

const root = document.documentElement;
const form = document.getElementById("auth-form");
const heading = document.getElementById("auth-title");
const nameLabel = document.getElementById("auth-name-label");
const nameInput = document.getElementById("auth-name-input");
const emailInput = document.getElementById("auth-email");
const passwordInput = document.getElementById("auth-password");
const submitButton = document.getElementById("auth-submit");
const message = document.getElementById("auth-message");
const modeButton = document.getElementById("auth-mode");
const demoButton = document.getElementById("auth-demo");
const signOutButton = document.getElementById("signout");
const userLabel = document.getElementById("user-label");

let mode = "signin";

function readUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || {};
  } catch {
    return {};
  }
}

function writeUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

async function hashPassword(email, password) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${email}:${password}`));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function showMessage(text, isError) {
  message.textContent = text;
  message.className = isError ? "message error" : "message ok";
}

function startSession(email, name) {
  localStorage.setItem(SESSION_KEY, email);
  userLabel.textContent = `Signed in as ${name}`;
  userLabel.hidden = false;
  signOutButton.hidden = false;
  root.dataset.auth = "in";
  form.reset();
  showMessage("", false);
}

function setMode(next) {
  mode = next;
  const signup = mode === "signup";
  nameLabel.hidden = !signup;
  heading.textContent = signup ? "Create an account" : "Sign in";
  submitButton.textContent = signup ? "Create account" : "Sign in";
  modeButton.textContent = signup ? "I already have an account" : "Create an account";
  showMessage("", false);
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      showMessage("Enter a valid email address.", true);
      return;
    }
    if (mode === "signup") {
      const name = nameInput.value.trim();
      if (name.length < 1 || name.length > 40) {
        showMessage("Name must be 1 to 40 characters.", true);
        return;
      }
      if (password.length < MIN_PASSWORD) {
        showMessage(`Password must be at least ${MIN_PASSWORD} characters.`, true);
        return;
      }
      const users = readUsers();
      if (users[email]) {
        showMessage("An account with this email already exists. Sign in instead.", true);
        return;
      }
      users[email] = { name, hash: await hashPassword(email, password) };
      writeUsers(users);
      startSession(email, name);
      return;
    }
    const user = readUsers()[email];
    if (!user || user.hash !== (await hashPassword(email, password))) {
      showMessage("Email or password is wrong.", true);
      return;
    }
    startSession(email, user.name);
  } catch (error) {
    console.error(error);
    showMessage("Could not sign in. Check that the page is opened over https or localhost.", true);
  }
});

demoButton.addEventListener("click", async () => {
  try {
    const users = readUsers();
    if (!users[DEMO.email]) {
      users[DEMO.email] = { name: DEMO.name, hash: await hashPassword(DEMO.email, DEMO.password) };
      writeUsers(users);
    }
    startSession(DEMO.email, DEMO.name);
  } catch (error) {
    console.error(error);
    showMessage("The demo account could not be opened here.", true);
  }
});

modeButton.addEventListener("click", () => setMode(mode === "signin" ? "signup" : "signin"));

signOutButton.addEventListener("click", () => {
  localStorage.removeItem(SESSION_KEY);
  root.dataset.auth = "out";
  userLabel.hidden = true;
  signOutButton.hidden = true;
  setMode("signin");
});

// Restore a saved session on load.
let savedUser = null;
try {
  const email = localStorage.getItem(SESSION_KEY);
  savedUser = email ? readUsers()[email] || null : null;
} catch {
  savedUser = null;
}
if (savedUser) {
  startSession(localStorage.getItem(SESSION_KEY), savedUser.name);
} else {
  root.dataset.auth = "out";
}
setMode("signin");
