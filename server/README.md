## Backend setup

Node.js 20+ API foundation: Firebase Admin authentication/profile and Socket.IO rooms (up to 8 players). **All payment and coin-purchase functionality has been removed.** Coins are intended to be earned through gameplay only.

1. Copy `.env.example` to `.env`.
2. Create a Firebase project; enable Authentication and Firestore; put the Firebase Admin service-account JSON into `FIREBASE_SERVICE_ACCOUNT_JSON`.
3. Set `CLIENT_ORIGIN` to the exact frontend origin, then run `npm install && npm start`.

Endpoints: `GET /health`, `GET /api/profile`. Socket auth uses a Firebase ID token; events: `room:join`, `room:players`, `player:state`, `player:moved`, `room:left`.

**Important:** this backend is source code only, not deployed or connected to the GitHub Pages game. The game still needs Firebase login UI, API URL configuration, Socket.IO client integration, remote-player rendering, and hosting configuration. The multiplayer room relay is a basic foundation, not server-authoritative gameplay or production matchmaking. Never commit service-account credentials.
