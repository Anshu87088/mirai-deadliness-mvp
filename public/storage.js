// Reads and writes the "deadlines" collection in Firestore.
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  Timestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import { firebaseConfig } from "./config.js";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const deadlines = collection(db, "deadlines");

// Saves one deadline. Only the four fields allowed in firestore.rules are written.
export function saveDeadline({ subject, title, dueMs, note }) {
  return addDoc(deadlines, {
    subject,
    title,
    dueAt: Timestamp.fromMillis(dueMs),
    note
  });
}

// Calls onChange with the full list, sorted by due time, every time the data changes.
export function watchDeadlines(onChange, onError) {
  return onSnapshot(
    query(deadlines, orderBy("dueAt")),
    (snapshot) => {
      const items = snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          subject: data.subject,
          title: data.title,
          note: data.note || "",
          dueMs: data.dueAt.toMillis()
        };
      });
      onChange(items);
    },
    onError
  );
}
