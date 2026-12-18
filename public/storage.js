// Reads and writes the "deadlines" collection in Firestore, and tracks the signed-in user through Firebase Authentication.
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  onSnapshot,
  query,
  where,
  Timestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { firebaseConfig } from "./config.js";
import { isDemo, demoItems, addDemoItem } from "./demo.js";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
export const auth = getAuth(app);
const deadlines = collection(db, "deadlines");

// Saves one deadline for the signed-in user. Only the fields allowed in firestore.rules are written.
export function saveDeadline({ subject, title, dueMs, note }) {
  if (isDemo()) {
    addDemoItem({ subject, title, dueMs, note });
    return Promise.resolve();
  }
  const user = auth.currentUser;
  if (!user) {
    return Promise.reject(new Error("Sign in before posting a deadline."));
  }
  return addDoc(deadlines, {
    subject,
    title,
    dueAt: Timestamp.fromMillis(dueMs),
    note,
    ownerId: user.uid
  });
}

// Calls onChange with the signed-in user's own deadlines, sorted by due time.
// In demo mode it calls onChange with the sample deadlines instead, and Firestore is not used.
// Signing out calls onChange with an empty list. Other people's deadlines are never requested.
export function watchDeadlines(onChange, onError) {
  let unsubscribe = null;
  let currentUser = null;

  function refresh() {
    if (unsubscribe) {
      unsubscribe();
      unsubscribe = null;
    }
    if (isDemo()) {
      onChange(demoItems());
      return;
    }
    if (!currentUser) {
      onChange([]);
      return;
    }
    unsubscribe = onSnapshot(
      query(deadlines, where("ownerId", "==", currentUser.uid)),
      (snapshot) => {
        const items = snapshot.docs
          .map((doc) => {
            const data = doc.data();
            return {
              id: doc.id,
              subject: data.subject,
              title: data.title,
              note: data.note || "",
              dueMs: data.dueAt.toMillis()
            };
          })
          .sort((a, b) => a.dueMs - b.dueMs);
        onChange(items);
      },
      onError
    );
  }

  document.addEventListener("demo-change", refresh);
  onAuthStateChanged(auth, (user) => {
    currentUser = user;
    refresh();
  });
}
