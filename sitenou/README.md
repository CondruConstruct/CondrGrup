# Condr Grup · 0–30% review

Serve the repository root over HTTP and visit `/sitenou/`. GitHub Pages serves this directory directly from main. The homepage and other existing routes have no dependency on this preview.

The review stops at the first suspended slab. The architectural drawing and construction are part of one Three.js scene. No stills, video, environment photos or image textures are used in the sequence. Portfolio photography appears separately below the experience.

- `page.js` takes native scroll distance divided by the available pinned distance, clamped and multiplied by 0.30. It requests a frame on scroll and resize. There is no elapsed-time animation.
- `plan.js` places the architectural line segments directly in scene coordinates. Each active pen interpolates the last vertex along the next stroke.
- `building.js` schedules individual footings, reinforcement, ties, ground beams, concrete pours, stairs, core, columns and beams. Vertex and fragment shaders add material texture. Dimensions are illustrative, unsuitable for engineering.
- `film.js` owns the single perspective camera, WebGL renderer, shadow map, and lights. `drawing.js` projects annotations through that same camera.
- `quote.js` uses the established quotation provider. Intercept provider calls in automated tests. WebGL 2 is required for the model. Navigation, portfolio and quotation remain available without it.

Self-hosted Three.js 0.187.0 was bundled with esbuild 0.28.2 using `--bundle --format=esm --minify --supported:template-literal=false` and an entry module re-exporting the named Three.js API used here. The MIT license is in vendor. Fontsource subsets of Newsreader, Archivo and DM Mono have OFL licenses in fonts.

Before release check identical renders after reverse scrolling, no animation during idle, one-pixel deltas, narrow portrait and landscape, and return navigation. Keep any further stages pending owner review.