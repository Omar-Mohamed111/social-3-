# Social App - FCM Web Test

A small HTML/CSS/JavaScript page to test Firebase Cloud Messaging in a browser.

## Files

- `index.html`: test interface
- `style.css`: page styling
- `app.js`: permission, token generation, copy action, foreground messages
- `firebase-config.js`: Firebase Web config and public VAPID key
- `firebase-messaging-sw.js`: background messaging service worker

## 1. Create/configure Firebase

1. Open https://console.firebase.google.com/
2. Create a Firebase project (or use an existing one).
3. Add a Web App from Project settings.
4. Copy the Firebase Web configuration into `firebase-config.js`.
5. Open Project settings -> Cloud Messaging -> Web Push certificates.
6. Generate or copy the public VAPID key into `firebase-config.js`.
7. In `firebase-messaging-sw.js`, replace the same Firebase config placeholders.

Enable Firebase Cloud Messaging for the project if the console asks you to.

## 2. Run locally

Do not open `index.html` with `file://`.

Run a local web server, for example VS Code Live Server, then open its localhost URL.
Push notifications require a secure context: HTTPS or localhost.

## 3. Test

1. Click **Enable & Generate FCM Token**.
2. Allow browser notifications.
3. Copy the generated FCM token.
4. In Firebase Console, open Messaging / Campaigns (the exact menu can vary).
5. Create a test notification and target the copied registration token, if the console offers that flow.
6. Test once with the page open (foreground) and once with it in the background.

## Important notes

- This is a browser test scaffold; it is not connected to your Social App backend yet.
- The Firebase project and credentials must be created in your own Firebase account. This folder cannot create a cloud project on your behalf.
- Never put a Firebase Admin SDK service-account private key in frontend code.
- The VAPID key used here is the public Web Push key.
- For production, send/store tokens through an authenticated backend endpoint, support multiple devices per user, remove stale tokens, and secure the Firebase Admin credentials on the server.
- Use a separate Firebase project for development and production where practical.
