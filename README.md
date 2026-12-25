# Indian Driving World 🇮🇳

A mobile-first browser **3D driving game prototype** built with Three.js.

## Play
Open https://monuchahar5.github.io/-Indian-Driving-World/ after GitHub Pages finishes deploying.

## Current gameplay
- Third-person 3D driving camera and keyboard/touch controls.
- Procedural Indian-inspired city blocks, road grid, buildings, trees and distant hills.
- Moving road traffic, traffic lights and simple pedestrian ambience.
- Car and bike-style vehicle models, showroom, paint selection and upgrades.
- Open City, Delivery, Taxi, Hill, Parking and Time Trial mode entry points.
- Collectible coins, mission rewards, XP and local browser save.
- Repeated traffic collisions can trigger a police response and fines.
- Hill mode adds uneven driving elevation; occasional rain atmosphere.

## Controls
- Mobile: on-screen left/right, accelerator and brake.
- Desktop: WASD or arrow keys.

## Hosting
GitHub Pages should be set to **Deploy from a branch → main → /(root)**. Three.js is loaded from jsDelivr CDN, so the game needs an internet connection.

## Honest development status
This is an evolving single-player prototype, not yet a finished commercial open-world simulator. Online multiplayer/private rooms, real player accounts and matchmaking, cloud saves, full police AI/challan rules, detailed pedestrian navigation, authentic separate mountain map, fully scripted taxi/delivery/parking objectives, towing, advanced vehicle physics and secure real-money purchases are still outstanding. Online play and payments require a backend, hosting and server-side validation.

## What the owner needs to do
No code changes or secrets are needed to test this build. Open the Pages link and refresh. A backend provider/account and its credentials will only be needed when we begin implementing live multiplayer, cloud profiles or payments.

## Backend (multiplayer and payments)

A Node.js backend foundation is available in [`server/`](server/): Firebase Admin login/profile verification, Socket.IO room server, Razorpay order/signature verification, webhook handling, and a Render deployment blueprint. It is **not live or connected to the GitHub Pages game yet**. Follow [`server/README.md`](server/README.md) and configure private environment secrets on your hosting provider. Never commit service-account or payment secrets.
