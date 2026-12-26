# Indian Driving World — 3D Asset Register

This project uses runtime-loaded glTF/GLB assets. They are fetched on demand and cached by Three.js in memory; the procedural mesh remains as a fallback if a remote asset cannot load.

## CC0 vehicle models

- Kenney / Prototype Kit — Vehicle: https://flockbay.com/assets/vehicle/ (CC0-1.0)
- Kenney / Car Kit — SUV: https://flockbay.com/assets/suv/ (CC0-1.0)
- Kenney / Car Kit — Truck: https://flockbay.com/assets/truck/ (CC0-1.0)
- Kenney / Racing Kit — Race Car Orange: https://flockbay.com/assets/race-car-orange/ (CC0-1.0)

The game loads the GLB files from Flockbay's public model endpoints through Three.js GLTFLoader. Model authorship remains with Kenney. The assets are lightweight stylized/low-poly game models, not photorealistic branded vehicles.

## CC0 PBR surface

- Poly Haven — Asphalt 03: https://polyhaven.com/a/asphalt_03
- The game requests 2K albedo, normal (OpenGL), and roughness maps from Poly Haven's public asset CDN.
- License: CC0.

## Runtime and optimization notes

- Three.js r160 GLTFLoader.
- Vehicle models are cloned from a per-URL in-memory cache.
- Shadows are enabled on loaded meshes.
- Procedural vehicles remain as a fallback when a model or texture request fails.
- Keep mobile texture resolution at 2K and avoid loading full 4K/8K maps on phones.

## Known scope

These starter assets are low-poly/stylized and provide real glTF asset loading, not AAA photorealism. Photorealistic Indian characters, detailed buildings, rigged animation clips, and vehicle-specific high-detail assets still require dedicated licensed assets and integration/testing.
