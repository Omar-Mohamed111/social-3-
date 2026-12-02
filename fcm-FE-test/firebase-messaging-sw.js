// Firebase Messaging background service worker.
// Keep this file at the web root so the browser can register it.
importScripts(
  "https://www.gstatic.com/firebasejs/11.10.0/firebase-app-compat.js",
);
importScripts(
  "https://www.gstatic.com/firebasejs/11.10.0/firebase-messaging-compat.js",
);

// Keep this config identical to firebase-config.js.
firebase.initializeApp({
  apiKey: "AIzaSyDIuuCE_LQ4U6Y_UIXTouUYvakFVNF7Cys",
  authDomain: "social-app-f2b40.firebaseapp.com",
  projectId: "social-app-f2b40",
  storageBucket: "social-app-f2b40.firebasestorage.app",
  messagingSenderId: "242813804432",
  appId: "1:242813804432:web:dd938f10633cab54671d15",
  measurementId: "G-WT1ZDL2HQ6",
});

const messaging = firebase.messaging();

// For notification payloads, Firebase displays the notification automatically
// while the page is in the background. Add custom handling here only if needed.
