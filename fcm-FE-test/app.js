import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";

import {
  getMessaging,
  getToken,
  onMessage,
  isSupported,
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-messaging.js";

import { firebaseConfig, vapidKey } from "./firebase-config.js";

// Backend URL
const API_URL = "http://localhost:3000";

// HTML Elements
const enableBtn = document.querySelector("#enableBtn");
const permissionStatus = document.querySelector("#permissionStatus");
const tokenOutput = document.querySelector("#tokenOutput");
const tokenStatus = document.querySelector("#tokenStatus");

const sendBtn = document.querySelector("#sendBtn");
const notificationTitle = document.querySelector("#notificationTitle");
const notificationBody = document.querySelector("#notificationBody");
const sendStatus = document.querySelector("#sendStatus");

const notifications = document.querySelector("#notifications");
const setupHint = document.querySelector("#setupHint");
const statusDot = document.querySelector("#statusDot");
const toast = document.querySelector("#toast");

let messaging = null;
let serviceWorkerRegistration = null;
let fcmToken = null;

// Show toast message
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  window.setTimeout(() => {
    toast.classList.remove("show");
  }, 2600);
}

// Check Firebase config
function isConfigReady() {
  return (
    Object.values(firebaseConfig).every(
      (value) =>
        typeof value === "string" &&
        value.length > 0 &&
        !value.startsWith("YOUR_"),
    ) &&
    vapidKey &&
    !vapidKey.startsWith("YOUR_")
  );
}

// Update browser permission
function updatePermissionStatus() {
  if (!("Notification" in window)) {
    permissionStatus.textContent = "Not supported";
    return;
  }

  permissionStatus.textContent = Notification.permission;
}

// Initialize Firebase Messaging
async function initializeMessaging() {
  if (!isConfigReady()) {
    throw new Error("Firebase config is missing.");
  }

  const supported = await isSupported();

  if (!supported) {
    throw new Error("Firebase Messaging is not supported.");
  }

  if (!messaging) {
    const app = initializeApp(firebaseConfig);
    messaging = getMessaging(app);
  }

  serviceWorkerRegistration = await navigator.serviceWorker.register(
    "./firebase-messaging-sw.js",
  );

  await navigator.serviceWorker.ready;
}

// Generate FCM token only
async function generateToken() {
  enableBtn.disabled = true;
  enableBtn.textContent = "Setting up...";

  try {
    if (!window.isSecureContext) {
      throw new Error("Use localhost or HTTPS.");
    }

    if (!("Notification" in window) || !("serviceWorker" in navigator)) {
      throw new Error("Browser notifications are not supported.");
    }

    await initializeMessaging();

    const permission = await Notification.requestPermission();

    updatePermissionStatus();

    if (permission !== "granted") {
      throw new Error("Notification permission was not granted.");
    }

    const token = await getToken(messaging, {
      vapidKey,
      serviceWorkerRegistration,
    });

    if (!token) {
      throw new Error("Firebase did not return an FCM token.");
    }

    fcmToken = token;
    tokenOutput.value = token;

    tokenStatus.textContent = "Token generated successfully.";
    setupHint.textContent = "FCM token is ready to use.";

    statusDot.classList.add("ready");
    sendBtn.disabled = false;

    showToast("FCM token generated.");
  } catch (error) {
    console.error("FCM setup error:", error);

    tokenStatus.textContent = error.message;
    setupHint.textContent = error.message;

    showToast(error.message || "Something went wrong.");
  } finally {
    enableBtn.disabled = false;
    enableBtn.textContent = "Enable & Generate FCM Token";
  }
}

// Send notification request to backend
async function sendNotification() {
  const title = notificationTitle.value.trim();
  const body = notificationBody.value.trim();

  if (!title || !body) {
    showToast("Enter notification title and message.");
    return;
  }

  if (!fcmToken) {
    showToast("Generate FCM token first.");
    return;
  }

  sendBtn.disabled = true;
  sendBtn.textContent = "Sending...";

  try {
    const response = await fetch(`${API_URL}/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title,
        body,
        token: fcmToken,
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to send notification request.");
    }

    const result = await response.text();

    sendStatus.textContent = `Backend response: ${result}`;

    console.log("Backend response:", result);

    showToast("Request sent to backend successfully.");
  } catch (error) {
    console.error("Send notification error:", error);

    sendStatus.textContent = error.message;

    showToast(error.message);
  } finally {
    sendBtn.disabled = false;
    sendBtn.textContent = "Send Notification";
  }
}

// Display received notification
function addNotification(title, body) {
  const empty = notifications.querySelector(".empty-state");

  if (empty) {
    empty.remove();
  }

  const item = document.createElement("article");
  item.className = "notification-item";

  const heading = document.createElement("strong");
  heading.textContent = title || "New notification";

  const message = document.createElement("p");
  message.textContent = body || "You received a message.";

  const time = document.createElement("time");
  time.textContent = new Date().toLocaleString();

  item.append(heading, message, time);

  notifications.prepend(item);
}

// Event listeners
enableBtn.addEventListener("click", generateToken);
sendBtn.addEventListener("click", sendNotification);

// Initial permission status
updatePermissionStatus();

// Initialize foreground messages
(async () => {
  try {
    if (!isConfigReady()) return;

    const supported = await isSupported();

    if (!supported) return;

    if (!messaging) {
      const app = initializeApp(firebaseConfig);
      messaging = getMessaging(app);
    }

    onMessage(messaging, (payload) => {
      console.log("Foreground FCM message:", payload);

      addNotification(
        payload.notification?.title || payload.data?.title,
        payload.notification?.body || payload.data?.body,
      );
    });
  } catch (error) {
    console.warn("Foreground listener error:", error);
  }
})();
