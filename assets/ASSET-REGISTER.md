# Indian Driving World — 3D Asset Register

This project uses runtime-loaded glTF/GLB assets. They are fetched on demand and cached by Three.js in memory; the procedural mesh remains as a fallback if a remote asset cannot load.

## CC0 vehicle models

- Kenney / Prototype Kit — Vehicle: https://flockbay.com/assets/vehicle/ (CC0-1.0)
- Kenney / Car Kit — SUV: https://flockbay.com/assets/suv/ (CC0-1.0)
- Kenney / Car Kit — Truck: https://flockbay.com/assets/truck/ (CC0-1.0)
- Kenney / Racing Kit — Race Car Orange: https://flockbay.com/assets/race-car-orange/ (CC0-1.0)

The game loads the GLB files from Flockbay's public model endpoints through Three.js GLTFLoader. Model authorship remains with Kenney. The assets are lightweight stylized/low-poly game models, not photorealistic branded vehicles.

## CC0 Indian bazaar district

- 3DAssets.dev — Indian Bazaar Street and Temple starter scene: https://cdn.3dassets.dev/assets/36582/v1/model.glb
- Pack: 62 GLB models, 6.2 MB, 88,196 triangles, metre units, CC0 1.0 Universal. Includes South Asian shopfronts, jali balconies, shrine, street stalls, road modules, auto-rickshaw, scooter, motorcycle and street props.
- Loaded as a single district at runtime; procedural city remains as fallback if the CDN asset fails.

## CC0 detailed player vehicle

- 3DAssets.dev — Coupe SUV (Car Park and Road Vehicle Fleet): https://cdn.3dassets.dev/assets/32518/v1/model.glb
- CC0 1.0 Universal; 31,452 triangles, 8 materials and 8 named animation clips according to the asset listing. Used as the player's default detailed SUV. Gameplay physics and controls remain implemented by the game.

## CC0 rigged humanoid base

- Quaternius — Universal Base Characters: https://quaternius.com/packs/universalbasecharacters.html
- Runtime model source: https://github.com/programasweights/avatar (the repository documents the bundled character as derived from Quaternius Universal Base Characters, CC0-1.0).
- The NPC crowd attempts to load the rigged GLB and drives detected humanoid limb bones with a lightweight procedural walk cycle. If the remote model is unavailable, the built-in procedural crowd remains visible.
- The GLB is loaded from the public GitHub raw endpoint at runtime; it is not bundled in this repository.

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

## Current scope and limitations

- Indian street architecture is generated procedurally with shopfronts, balconies, parapets, rooftop tanks, awnings, and facade details; these are original game meshes, not scanned real buildings.
- The crowd uses a CC0 rigged humanoid base where the remote GLB loads, with a procedural bone-driven walk cycle. The project does not yet ship a separate authored walk/run animation library or a diverse set of photoreal human scans.
- The player's default SUV now uses a detailed CC0 coupe-SUV GLB; traffic and other vehicle fallbacks still include Kenney low-poly/stylized models. No real manufacturer brands are reproduced.
- Runtime external asset availability and CORS must be tested in the target browser/device; procedural fallback remains enabled.
