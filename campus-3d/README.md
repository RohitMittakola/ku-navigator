# KU Navigator · 3D campus study

This folder is independent of the existing Leaflet application. Run `npm ci` and `npm run build` here. Open the resulting `campus-3d/index.html` directly in a WebGL 2 browser. It embeds the map, project photographs and Three.js, so it works offline. The generated file is ignored by Git.

The preview starts in **Orbit 360°** at Central Library. Select **Places** or search to jump to one of 26 destinations. Click an unnamed building directly to inspect its mapped footprint. The numbers assigned to those buildings are preview identifiers.

- **Orbit 360°** locks onto the building. Drag horizontally to rotate, vertically to tilt, and pinch or scroll to zoom. Spin turns the camera continuously. Isolate removes surrounding objects, and Front faces the entrance.
- **Walk** places the camera at 1.67 m. Tap open ground to walk straight to it, or use WASD, arrow keys or the joystick. Drag to look, turn with Q and E, and hold Shift or toggle Fast to run. A tap does not calculate a detour. Walk around obstructions manually. Reset returns to the selected place.
- **Fly** lets you move freely. E raises the camera, Q lowers it. You can also hold the on-screen arrows. Switching back to Walk lands on nearby open ground.
- **Map** restores panning and the 2D/3D toggle. Overview frames the campus. Pan to a spot at a local zoom level and select Walk to explore from there.

The walking model uses ground-level collisions with building footprints, columns, tree trunks and other obstacles. The site is flat and buildings have exteriors only. The small map shows the camera, not a GPS position. `travel.js` contains camera movement, obstacle tests and the local map.

For the optional browser regression test, run `npm run build` and `node preview.test.cjs` in an environment with Playwright and Chrome available. The test opens the built page offline and checks rotation, movement, touch input and mode changes.

## Scope and accuracy

This is a visual study. Do not use the positions or pathways for navigation. The ground dimensions and road geometry have map references. The building heights, architectural proportions, back walls, trees, signs, parking, planting, paths and track markings are artistic estimates. Campus survey data would be needed for routing.

- [OpenStreetMap campus boundary](https://www.openstreetmap.org/way/280429445) and [University Ground](https://www.openstreetmap.org/way/285907948) anchor the layout. The positions for Commerce, Indoor Stadium and Administration follow the mapped campus features where the original pins diverge. Other positions are estimates and are identified in the model notes. The VC office is grouped with Administration.
- The project photos in `../image` are the primary façade references. The mobile library photo shows pink bands, an accessible ramp and perforated screens. The [university photo gallery](https://www.sdlceku.co.in/photogallery.php) and [exterior reference](https://www.getmyuni.com/articles/ku-revaluation-results) informed the library study. The garden and palms are illustrative.
- The auditorium photo and the [campus gallery](https://www.collegebatch.com/880-kakatiya-university-campus-tour-warangal) informed the blue fins, cream walls, glass, columns and lawn. The gallery also informed the green Humanities block. The project images cs.jpg, pharmacy.jpg, botany.jpg, uccbm.jpg, engineering.jpg and sdlce.jpg informed the other department studies.
- The [campus sports report](https://kakatiya.ac.in/web/notifications/60_2020-2021.pdf#page=25) and [sports pavilion photos](https://www.linkedin.com/posts/dr-t-sudhakar-reddy-phd-mba-epbm-iim-c-bsc-ag-35207161_today-i-played-cricket-with-warangal-team-activity-7182015139766816769-OccY) informed the red-earth field, cricket pitch and Sports Board pavilion. The existing sprts.jpg shows an indoor court. The file senatehall.jpg shows an auditorium interior. Neither is an exterior reference.
- [KU's canteen tender](https://kakatiya.ac.in/web/notifications/2874_Tender%20Notice%20for%20Univ.%20Canteen.pdf) documents the facility. An identifiable outdoor photograph was unavailable. The canteen is a concept near the existing pin, with an invented roof, tables and terrace. No exterior from another university was substituted.

## Data and implementation

`plan.json` contains an adapted extract © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). It contains the site boundary, ground, 122 building outlines and 93 road ways from the [map extract](https://api.openstreetmap.org/api/0.6/map?bbox=79.5428,18.019,79.564,18.0355). Coordinates are east and south in approximate metres from 18.026° N, 79.553° E, scaled by 105900 and 110700 metres per degree respectively. This file is the editable map data. The browser build embeds a copy.

`places.js` defines labels, camera anchors and confidence notes. `model.js` constructs the site, mapping and instance batches. `landmarks.js` builds individual structures with local +Z at the entrance. The renderer suppresses background outlines overlapping the custom models. `main.js` controls camera, search and selection. Third-party web photographs were research references only. The Three.js MIT license is included in the browser build.
