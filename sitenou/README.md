# Condr Grup immersive preview

Serve the repository root with a static HTTP server and open `/sitenou/`. The production site uses GitHub Pages from the root of `main`. This directory has no build step. It links to existing project and service pages and the existing privacy policy. No root templates, redirects, site scripts, indexing files, or deployment settings are required. The preview is public and requests `noindex` during review.

## Scene

- `page.js` maps native scrolling to normalized progress. The chapter buttons use the same timeline. Reduced-motion and non-WebGL browsers step through rendered stills.
- `building.js` generates the conceptual residence in metres, including the staged structure, enclosure, utility routes and finishes. These are illustrative dimensions, unsuitable for engineering or fabrication. The ink pass uses the same model as the built pass.
- `film.js` owns lighting, the camera, the middle-floor window and the transition to a generated architectural interior still. The still illustrates a concept. The three portfolio photos document company work.
- `drawing.js` and `trees.js` render the surrounding survey lines and vegetation. Render-on-demand stops when progress settles.
- `quote.js` creates the native quote dialog. Tests should intercept the provider URL locally and exercise rejection and retry without transmitting a lead.

## Assets

Three.js 0.187.0 is bundled locally with esbuild 0.28.2. The MIT license is in `vendor/`. To refresh, install the pinned packages in a temporary directory and create an entry file with the following line.

```js
export {Scene, PerspectiveCamera, WebGLRenderer, InstancedMesh, BoxGeometry, MeshStandardMaterial, MeshBasicMaterial, Color, Vector3, Matrix4, Object3D, DirectionalLight, HemisphereLight, PCFShadowMap, InstancedBufferAttribute, PlaneGeometry, TextureLoader, SRGBColorSpace, Mesh, MathUtils, CylinderGeometry, DoubleSide, CanvasTexture, RepeatWrapping} from 'three'
```

Run `esbuild entry.js --bundle --format=esm --minify --supported:template-literal=false --outfile=vendor/three.js` and copy the output and license here. Review the shader hooks before upgrading. Newsreader, Archivo and DM Mono are self-hosted Latin and Latin Extended subsets from Fontsource with their OFL licenses in `fonts/`.

The Grenoble photograph comes from the company's earlier Grenoble design. Imona Grup and Port Mall use the live site's original image paths. To refresh the fallback WebPs after model changes, capture the art layer with the header, copy and controls hidden at 1600 × 1000, 1.5 device scale, for the first five stops in `page.js`. Crop the viewport from x = 512 to its right edge and resize to 1250 pixels wide. Check alignment on phones and tablets.

## Release checks

Check the six chapters forward and backward, the transition through the glass, small portrait and landscape layouts, browser zoom, reduced motion, keyboard navigation, and the form with intercepted responses. Check project and service links from the deployed subdirectory. Compare the live homepage hash with the pre-release homepage and verify the Git diff contains only this directory. Removing the isolated addition in a later commit retires the preview.