// Service worker: shows alerts through the registration, and opens the app when an alert is tapped.
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) => {
      if (windows.length > 0) {
        return windows[0].focus();
      }
      return self.clients.openWindow("/");
    })
  );
});
