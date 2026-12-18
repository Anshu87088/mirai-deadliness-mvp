// Sign-in with Firebase Authentication (email and password). Firestore rules use the signed-in user to limit what each person can read.
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { auth } from "./storage.js";
import { isDemo, startDemo, endDemo } from "./demo.js";

const SESSION_KEY = "mirai.session"; // only used by the head script to avoid a flash before Firebase answers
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

const ERRORS = {
  "auth/email-already-in-use": "An account with this email already exists. Sign in instead.",
  "auth/invalid-email": "Enter a valid email address.",
  "auth/weak-password": `Password must be at least ${MIN_PASSWORD} characters.`,
  "auth/invalid-credential": "Email or password is wrong.",
  "auth/wrong-password": "Email or password is wrong.",
  "auth/user-not-found": "Email or password is wrong.",
  "auth/too-many-requests": "Too many tries. Wait a few minutes and try again.",
  "auth/network-request-failed": "No internet connection. Check your network and try again."
};

function showMessage(text, isError) {
  message.textContent = text;
  message.className = isError ? "message error" : "message ok";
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

function explain(error) {
  console.error(error);
  return ERRORS[error?.code] || "Could not sign in. Try again.";
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;
  try {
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
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(credential.user, { displayName: name });
    } else {
      await signInWithEmailAndPassword(auth, email, password);
    }
    form.reset();
    showMessage("", false);
  } catch (error) {
    showMessage(explain(error), true);
  }
});

// Demo mode needs no account: it shows sample deadlines kept in this tab only.
demoButton.addEventListener("click", () => {
  startDemo();
  showSignedIn("Demo mode: sample deadlines, nothing is saved");
});

modeButton.addEventListener("click", () => setMode(mode === "signin" ? "signup" : "signin"));

signOutButton.addEventListener("click", () => {
  if (isDemo()) {
    endDemo();
    showSignedOut();
    return;
  }
  signOut(auth);
});

function showSignedIn(text) {
  userLabel.textContent = text;
  userLabel.hidden = false;
  signOutButton.textContent = isDemo() ? "Exit demo" : "Sign out";
  signOutButton.hidden = false;
  root.dataset.auth = "in";
}

function showSignedOut() {
  userLabel.hidden = true;
  signOutButton.hidden = true;
  root.dataset.auth = "out";
  setMode("signin");
}

// Firebase tells us who is signed in, on load and after every sign-in or sign-out.
onAuthStateChanged(auth, (user) => {
  if (user) {
    if (isDemo()) {
      endDemo(); // a real sign-in replaces demo mode
    }
    localStorage.setItem(SESSION_KEY, user.email || user.uid);
    showSignedIn(`Signed in as ${user.displayName || user.email}`);
  } else {
    localStorage.removeItem(SESSION_KEY);
    if (isDemo()) {
      showSignedIn("Demo mode: sample deadlines, nothing is saved");
    } else {
      showSignedOut();
    }
  }
});

setMode("signin");
