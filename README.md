# Indian Driving World 🇮🇳

A mobile-first browser **3D Indian driving game prototype** built with Three.js, featuring an open procedural city and a separately loaded South Asian bazaar district.

## Play
Open https://monuchahar5.github.io/-Indian-Driving-World/ after GitHub Pages finishes deploying.

## Current gameplay
- Third-person 3D driving camera and keyboard/touch controls, with acceleration, braking, reverse, speed-sensitive steering, handbrake and gear indicator.
- Procedural Indian-inspired open city plus a real-scale CC0 South Asian bazaar district (shopfronts, jali balconies, shrine, stalls, road modules and street props) loaded as a GLB scene.
- Detailed CC0 coupe-SUV GLB as the default player vehicle, with procedural/low-poly traffic and fallback vehicle meshes.
- Moving road traffic, traffic lights and simple pedestrian ambience.
- Car and bike-style vehicle models, showroom, paint selection and upgrades.
- Open City, Delivery, Taxi, Hill, Parking and Time Trial objectives; Time Trial has a 120-second limit.
- Collectible coins, mission rewards, XP and local browser save; traffic impacts have a cooldown, and parking uses a visible marked bay.
- Repeated traffic collisions can trigger a police response and fines.
- Hill mode adds uneven driving elevation; occasional rain atmosphere.

## Controls
- Mobile: on-screen left/right, accelerator and brake.
- Desktop: WASD or arrow keys.

## Hosting
GitHub Pages should be set to **Deploy from a branch → main → /(root)**. Three.js is loaded from jsDelivr CDN, so the game needs an internet connection.

## Honest development status
This is an evolving single-player prototype, not yet a finished commercial open-world simulator. Online multiplayer/private rooms, real player accounts and matchmaking, cloud saves, full police AI/challan rules, detailed pedestrian navigation, an independent mountain map, expanded taxi/delivery mission logic, towing, professional licensed 3D vehicle assets, and production-grade vehicle physics remain outstanding. Payment processing and coin purchases have been removed by design.

## What the owner needs to do
No code changes or secrets are needed to test this build. Open the Pages link and refresh. A backend provider/account and its credentials will only be needed when live multiplayer and cloud profiles are implemented.

## Backend (multiplayer foundation)

A Node.js backend foundation is available in [`server/`](server/) for Firebase Admin authentication/profile and Socket.IO rooms. **Payment processing and coin purchases have been removed.** The backend is not deployed or connected to the GitHub Pages game yet. See [`server/README.md`](server/README.md) for setup.


## New account and map foundations

- Added email/password Firebase account UI, profile load/save client integration, and Socket.IO room/remote-player position relay client.
- Added an independent mountain driving zone with a winding road and mountain terrain.
- Traffic vehicles slow when the player approaches; police pursuit follows the player after repeated collisions.
- Before accounts/cloud/multiplayer can connect, configure `firebase-config.js`, create Firebase Authentication + Firestore, and deploy `server/` using the Render blueprint. The included Firebase values are placeholders.
- The current multiplayer is an early room/position relay, not production matchmaking or server-authoritative simulation. The vehicle bodies remain procedural primitives; licensed professional GLB car/bike assets and full production physics/testing are not yet included. Do not treat this as a finished commercial release.
