// Posts a deadline after checking the passcode and the fields.
import { CLASS_PASSCODE } from "./config.js";
import { saveDeadline } from "./storage.js";
import { validateDeadline } from "./logic.js";

const form = document.getElementById("deadline-form");
const submitButton = document.getElementById("submit-button");
const message = document.getElementById("form-message");

function showMessage(text, isError) {
  message.textContent = text;
  message.className = isError ? "message error" : "message ok";
}

// Clears the "Posted" note once the next entry starts, so it does not look like a second save.
form.addEventListener("input", () => {
  if (message.classList.contains("ok")) {
    showMessage("", false);
  }
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const passcode = form.elements.passcode.value;
  const result = validateDeadline(
    {
      subject: form.elements.subject.value,
      title: form.elements.title.value,
      date: form.elements.date.value,
      time: form.elements.time.value,
      note: form.elements.note.value,
      passcode
    },
    CLASS_PASSCODE
  );

  if (result.error) {
    showMessage(result.error, true);
    return;
  }

  submitButton.disabled = true;
  showMessage("Saving...", false);
  try {
    await saveDeadline(result.value);
    form.reset();
    form.elements.passcode.value = passcode; // keep the passcode for the next post
    showMessage("Posted. It appears in the Pending list.", false);
  } catch (error) {
    console.error(error);
    showMessage("Could not save. Check your internet connection and try again.", true);
  } finally {
    submitButton.disabled = false;
  }
});
