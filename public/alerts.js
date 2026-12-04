// Turns alerts on (this needs a tap), sends a test alert, and registers the service worker.
const statusText = document.getElementById("alerts-status");
const enableButton = document.getElementById("alerts-button");
const testButton = document.getElementById("alerts-test");

export function alertsSupported() {
  return "Notification" in window && "serviceWorker" in navigator;
}

// True when the page is open in Safari on an iPhone or iPad, not from the Home Screen.
export function isIphoneOutsideHomeScreen() {
  if (!/iPhone|iPad|iPod/.test(navigator.userAgent)) {
    return false;
  }
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  return !standalone;
}

// Shows one notification through the service worker, which works on Android and on iPhone Home Screen apps.
export async function showAlert(title, body, tag) {
  const registration = await navigator.serviceWorker.ready;
  await registration.showNotification(title, { body, tag });
}

function renderStatus() {
  enableButton.hidden = true;
  testButton.hidden = true;

  if (!alertsSupported()) {
    statusText.textContent = "This browser does not support alerts.";
  } else if (isIphoneOutsideHomeScreen()) {
    statusText.textContent =
      "On iPhone, first add this app to your Home Screen (Share, then Add to Home Screen), then open it from there.";
  } else if (Notification.permission === "granted") {
    statusText.textContent = "Alerts are on. Reminders work while this page is open.";
    testButton.hidden = false;
  } else if (Notification.permission === "denied") {
    statusText.textContent =
      "Alerts are blocked. Allow notifications for this site in your browser settings.";
  } else {
    statusText.textContent = "Alerts are off. Tap the button to turn them on.";
    enableButton.hidden = false;
  }
}

enableButton.addEventListener("click", async () => {
  await Notification.requestPermission();
  renderStatus();
});

testButton.addEventListener("click", () => {
  showAlert("Test alert", "If you can read this, alerts work on this device.", "test").catch(
    (error) => {
      console.error(error);
      statusText.textContent = "The test alert could not be shown. Check the browser settings.";
    }
  );
});

if ("serviceWorker" in navigator) {
  navigator.serviceWorker
    .register("sw.js")
    .catch((error) => console.error("Service worker failed:", error));
}

renderStatus();
