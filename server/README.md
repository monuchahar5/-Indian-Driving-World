## Backend setup

Node.js 20+ API foundation: Firebase Admin authentication/profile and Socket.IO rooms (up to 8 players). **All payment and coin-purchase functionality has been removed.** Coins are intended to be earned through gameplay only.

1. Copy `.env.example` to `.env`.
2. Create a Firebase project; enable Authentication and Firestore; put the Firebase Admin service-account JSON into `FIREBASE_SERVICE_ACCOUNT_JSON`.
3. Set `CLIENT_ORIGIN` to the exact frontend origin, then run `npm install && npm start`.

Endpoints: `GET /health`, `GET /api/profile`. Socket auth uses a Firebase ID token; events: `room:join`, `room:players`, `player:state`, `player:moved`, `room:left`.

**Important:** this backend is source code only, not deployed or connected to the GitHub Pages game. The game still needs Firebase login UI, API URL configuration, Socket.IO client integration, remote-player rendering, and hosting configuration. The multiplayer room relay is a basic foundation, not server-authoritative gameplay or production matchmaking. Never commit service-account credentials.

## Live accounts, cloud profile and multiplayer

- Create a Firebase project; enable Email/Password Authentication and Firestore.
- Copy `firebase-config.example.js` to `firebase-config.js` and fill in the Firebase Web App config.
- Deploy the Node service using the Render blueprint. Add `FIREBASE_SERVICE_ACCOUNT_JSON` as a Render secret and set `CLIENT_ORIGIN` to the GitHub Pages origin.
- Set the deployed HTTPS API URL in `firebase-config.js`.
- The browser client must be configured to use this service. Socket.IO room relay is currently a prototype, not authoritative gameplay, matchmaking or production anti-cheat.
