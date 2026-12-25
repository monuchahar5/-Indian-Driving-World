## Backend setup

Node.js 20+ API foundation: Firebase Admin authentication/profile, Socket.IO rooms (up to 8 players), and Razorpay INR coin orders with server-side signature verification and webhook idempotency.

1. Copy `.env.example` to `.env`.
2. Create Firebase project; enable Authentication and Firestore; put the Firebase Admin service-account JSON into `FIREBASE_SERVICE_ACCOUNT_JSON`.
3. Create Razorpay test keys and a webhook secret. Configure `/api/payments/webhook` for `payment.captured`.
4. Set `CLIENT_ORIGIN` to the exact frontend origin, then run `npm install && npm start`.

Endpoints: `GET /health`, `GET /api/profile`, `POST /api/payments/order`, `POST /api/payments/verify`, webhook `/api/payments/webhook`. Socket auth uses a Firebase ID token; events: `room:join`, `room:players`, `player:state`, `player:moved`, `room:left`.

**Important:** this is backend source, not a deployed/connected live service. The GitHub Pages game still needs Firebase login UI, API URL configuration, Socket.IO client integration, remote-player rendering, and Razorpay checkout integration. Do not put service-account or Razorpay secret keys in frontend files. Start in test mode; live payments require an activated merchant account.
