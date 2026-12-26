# KU Navigator · 3D campus study

The [live 3D map](https://rohitmittakola.github.io/ku-navigator/campus-3d/) runs alongside the existing Leaflet application. Run `npm ci` and `npm run build` in this folder. Open the resulting `campus-3d/index.html` in a WebGL 2 browser. It embeds the map, project photographs and Three.js, so it works offline. GitHub Pages serves the static files on `main` directly. Rebuild and commit the generated `index.html` with any changes to the 3D map.

The map starts in **Orbit 360°** at Central Library. Select **Places** or search to jump to one of 44 named destinations. Click an unnamed building directly to inspect its mapped footprint. The numbers assigned to those buildings are model identifiers.

- **Orbit 360°** locks onto the building. Drag horizontally to rotate, vertically to tilt, and pinch or scroll to zoom. Spin turns the camera continuously. Isolate removes surrounding objects, and Front faces the entrance.
- **Walk** places the guest camera at 1.67 m. Tap open ground to walk straight to it, or use WASD, arrow keys or the joystick. Drag to look, turn with Q and E, and hold Shift or toggle Fast to run. A tap does not calculate a detour. Walk around obstructions manually. Reset returns to the selected place.
- **Fly** lets you move freely. E raises the camera, Q lowers it. You can also hold the on-screen arrows. Switching back to Walk lands on nearby open ground.
- **Map** restores panning and the 2D/3D toggle. Overview frames the campus. Guests can pan to a spot at a local zoom level and select Walk to explore from there. Signed-in players can switch back to Walk to resume their visit.

Use **Direction** next to a place in Walk mode to track its approach while remaining at the current location. Tap the arrow to face it. Distances are straight-line estimates within the model. The inset map is north-up and shows your compass bearing. To start at a specific place, append `#walk/phule` or `#orbit/phule` to the preview URL, substituting the desired place ID.

The walking model uses ground-level collisions with building footprints, columns, tree trunks and other obstacles. Walk follows the modelled terrain, the auditorium steps and the raised corridors. The auditorium, Phule courtyard, Babu Jagjeevan Ram Hostel and Common Mess have an **Enter** button. Use the same button again to move between views. The other floors and most rooms are exterior studies. Use `#inside/auditorium`, `#inside/babu`, `#inside/phule` or `#inside/mess` to open an interior directly. At Babu, **Room** opens a furnished example and **Yard** opens the play area. **Reset** returns to the outdoor approach. The small map shows the virtual camera position. `travel.js` contains camera movement, obstacle tests and the local map.

For the optional browser regression test, run `npm run build` and `node preview.test.cjs` in an environment with Playwright and Chrome available. The test opens the built page offline and checks rotation, movement, touch input and mode changes. It also checks each drive centreline at half-metre intervals against the same obstacles used by Walk, and verifies the entrance paths, indoor viewpoints and bridge. The view can turn from Informatics to its bus stop.

## Playing together

Use **Join friends** in the 3D map. The old `day.html` link opens this same map. The timetable and points are gone. Guests can still explore and use GPS. Signing in adds an avatar to Walk with a third-person camera and optional first-person view.

### Our batch book

Open **Batch book** or **Friends → Book**. Pick a stop to travel there and perform its action. Friends see an invitation and can tap the same stop. You can also walk there and use **Actions**. Try **Sip chai** at Gate 1, **Laugh** in the classroom, **Clap** in the computer lab, **Selfie** at Common Mess and **Dance** at the auditorium. Use the standalone classroom and lab destinations for the two indoor stamps. Outdoor stops count within eight virtual metres of the hangout.

Two people doing the action together earn a stamp. Five or more earn gold. **Ask in chat** prepares a question for you to edit and send. **Save group photo** captures the 3D scene while you are together. **Save postcard** downloads a PNG with the names of the largest group you joined at that stop this session. The browser saves only your best group size per stop and account for later visits. Sign-out clears the current postcards. The room keeps live attendance in memory and removes you when you stop the gesture, switch out of Walk or disconnect.

### Run a private preview

From this directory with Node.js 22.12 or newer, run the commands below. Each invite command prints a one-time copy of a new random password. Use a different ID for every player.

```sh
npm ci
npm run build
node server.mjs invite friend1
node server.mjs invite friend2
npm start
```

Open [the map](http://127.0.0.1:4186/campus-3d/#friends) in two windows on this computer and sign in with different IDs. A player picks a unique campus name once and can change characters at each login. To reserve a specific name in advance, use `node server.mjs invite friend3 "Campus Name"`. An account can have one session at a time. The client attempts to resume dropped connections. Sessions end on refresh, sign-out or after 12 hours. One campus supports up to eight signed-in students.

**Access note** — Use distinct IDs. For a local preview, demo IDs such as `demo1` / `password1` allow direct sign-in. On Vercel, sign in as demo1 / password1 and demo2 / password2 for a separate public two-player map. These slots are shared, so avoid private conversations. Other student accounts require owner approval. Request access and send the code privately to the owner.

- **Walk** with WASD, arrow keys, tap-to-walk or the stick. Hold Shift or tap Fast to run. Press Space or tap Jump. Drag to turn the camera.
- **Friends** shows names and virtual locations. Choose **Meet** to appear next to a student. **Hangouts** opens campus spots and furnished interiors. The checked-shirt student starts at Babu Jagjeevan Ram Hostel. The student in a kurti and chunni starts at Jasmine Hostel, a fictional private hostel outside Gate 1. Its building and Room 204 are artistic additions excluded from GPS destinations.
- **Actions** includes waving, sitting, having chai, studying, changing accessories and switching perspective. These actions are optional.
- **Chat** is visible to everyone signed in. The server does not persist chat history or coordinates. Other players see only virtual poses and avatar names. GPS readings stay local.
- **Join voice** asks for microphone permission and starts muted. Everyone in the call can hear unmuted participants. WebRTC sends audio directly between peers where possible. Leave voice to release the microphone. Text chat continues without it.

### Campus lighting and interactions

In Orbit, Walk or Fly, tap the sun to cycle through daylight, golden hour and dusk. Each player can choose a different sky. For a view down the canal, open Friends → Hangouts → Canal lookout. Try Wave or Namaste near the students on the library walk. Ambient students react locally and never occupy an online slot. Nearby friends can tap a reply on a name tag to wave back, pose, dance, clap or have chai.

The outdoor renderer combines a cached sun shadow map with a smaller silhouette pass for moving students, procedural surface finishes and a reduced-resolution bloom pass. The WebGL lens uses half-float colour when supported. Map and GPS skip these postprocessing passes. Reduced motion pauses idle animation in solo exploration. The landscaping, terrace equipment, vehicles, vendors and student activity are illustrative. Parked vehicles are scenery.

### Running on a network

GitHub Pages can serve the compiled map alone. Multiplayer needs the Node process with the WebSocket endpoint at `/campus-3d/live`. The default server binds to loopback. For a remote deployment, use a dedicated HTTPS origin and a TLS reverse proxy with WebSocket upgrades. Set `KU_ORIGIN` to the exact public HTTPS origin without a trailing slash. Configure `PORT` and `KU_HOST` to match your private upstream. Keep the Node listener private. Use a single process for the shared room.

Set `KU_DATA` to a persistent, private directory outside the web root for both the server and the invite command. It defaults to the git-ignored `.local` directory. Store passwords separately and privately. The server stores salted scrypt hashes and reserved names. Use a fresh account directory for production.

For the existing GitHub Pages and Vercel setup, stage the updated service with `node stage-service.mjs` and deploy it from `checks/host`. While an older service is running, the book follows the Walk poses it already relays. Server-side attendance, assigned slots and the sign-in queue require the updated service. Separate function instances have independent rooms. For a single room, serve the site and WebSocket endpoint from one long-running Node process on a dedicated origin as described above.

Browser microphones require a [secure context](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia). Set `KU_ICE_SERVERS` to a JSON array of WebRTC ICE server entries for network use. Defaults to direct connections for this local preview. Provide [TURN relay access](https://webrtc.org/getting-started/turn-server) for restrictive networks. The configuration is sent to authenticated clients, so use limited-lifetime credentials and keep the TURN signing secret outside that configuration.

### Multiplayer test

Run `node reunion.test.mjs` for an isolated eight-player WebSocket test covering simultaneous login, room capacity, movement, chat, upstairs positions, all five stamps, disconnection and recovery.

With Chrome installed and Python Playwright available (`python -m pip install playwright`), run `python shared_test.py` after a build. The check starts a temporary loopback server, creates disposable invitations and uses simulated microphones in isolated browser sessions. It exercises login, reserved names, duplicate session rejection, desktop and touch jumps, accessories, chat, voice, room visits, map switching and sign-out.

## Live GPS

On campus, tap **GPS** and allow location access. Pick a destination from the directory, search for a name or building number, or tap a building. You can also choose **GPS route** on a place card. The blue dot shows the device position, the circle shows reported accuracy and the blue line follows the road network. The last dark dot is the end of the mapped route. The flag marks the destination. Check campus signs for the remaining approach. **Full route** frames the route. **Recenter** resumes automatic following after you pan. **Stop GPS** or switching modes ends tracking.

The browser needs HTTPS and location services. The 3D page requests location only in GPS mode. It uses the browser's location updates and calculates routes locally. It does not save a track or send coordinates to a routing service. If you are outside the map or deny access, **Preview from Main Gate** lets you try a route with tracking turned off.

`gps.js` manages the location watch, directions and projected overlay. It pauses guidance for readings over 30 seconds old, uncertainty above 50 m or a starting point more than 90 m from a connected road. `routing.js` converts each fresh fix to the local coordinate system and finds a route using a shortest-path tree rooted at the destination road segment. The network uses connected residential roads, service roads, tracks and paths, including estimated drives at Phule Hostel and KUCET. The estimate of walking time assumes 75 m per minute on the route. The app has no live gate, closure or accessibility information.

After building, run `node gps.test.cjs` with Chrome and Playwright installed for offline browser tests with simulated locations. The route checks in `node preview.test.cjs` cover both gates, all destinations and the canal crossing.

## Scope and accuracy

The GPS routes are approximate outdoor guides. Some roads end well short of the destination. Entrance locations and pedestrian access have not been field verified. Follow local signs and access rules. The ground dimensions and road geometry have map references. The building heights, architectural proportions, back walls, trees, signs, parking, planting, paths and track markings are artistic estimates.

- [OpenStreetMap campus boundary](https://www.openstreetmap.org/way/280429445) and [University Ground](https://www.openstreetmap.org/way/285907948) anchor the layout. The positions for Commerce, Indoor Stadium and Administration follow the mapped campus features where the original pins diverge. Other positions are estimates and are identified in the model notes. The VC office is grouped with Administration.
- The project photos in `../image` are the primary façade references. The mobile library photo shows pink bands, an accessible ramp and perforated screens. The [university photo gallery](https://www.sdlceku.co.in/photogallery.php) and [exterior reference](https://www.getmyuni.com/articles/ku-revaluation-results) informed the library study. The garden and palms are illustrative.
- The auditorium photo and the [campus gallery](https://www.collegebatch.com/880-kakatiya-university-campus-tour-warangal) informed the blue fins, cream walls, glass, columns and lawn. The gallery also informed the green Humanities block. The project images cs.jpg, pharmacy.jpg, botany.jpg, uccbm.jpg, engineering.jpg and sdlce.jpg informed the other department studies.
- The [campus sports report](https://kakatiya.ac.in/web/notifications/60_2020-2021.pdf#page=25) and [sports pavilion photos](https://www.linkedin.com/posts/dr-t-sudhakar-reddy-phd-mba-epbm-iim-c-bsc-ag-35207161_today-i-played-cricket-with-warangal-team-activity-7182015139766816769-OccY) informed the red-earth field, cricket pitch and Sports Board pavilion. The existing sprts.jpg shows an indoor court. The file senatehall.jpg shows an auditorium interior. Neither is an exterior reference.
### Street-level reference notes

The model uses original geometry and materials. Google Maps listings were opened by place name for visual reference and compared with satellite views and the project photos. No Google tiles or contributor photo files are embedded. Place cards include links where available. Map labels and public photos may be incomplete or dated.

- [Mahatma Jyotirao Phule Boys PG Hostel](https://www.google.com/maps/search/?api=1&query=Mahatma+Jyotirao+Phule+Boys+PG+Hostel+Kakatiya+University+Hanamkonda) has a November 2025 entrance photograph by Malavath Gopal. The arched recesses, upper pergolas, projecting porch, three levels, ramp, kerbs and benches reference that photo. The [satellite view](https://www.google.com/maps/@18.0272,79.5608,19z/data=!3m1!1e3) shows four courtyard wings, a central court and a drive on the north side. The anchor is at the centre of the complex, south of the listing pin.
- The public photos of [Vidyaranya Pharmacy Hostel](https://www.google.com/maps/search/?api=1&query=Pharmacy+Hostel+Kakatiya+University+Hanamkonda) and [Babu Jagjeevan Ram Hostel](https://www.google.com/maps/search/?api=1&query=Babu+Jagjeevan+Ram+Hostel+Kakatiya+University+Hanamkonda) informed the distinctive entrance and open corridors. The northern group uses the mapped outlines as a guide. The Ambedkar elevations are illustrative.
- Pothana and Padmakshi use project entrance photos. Their specific blocks are uncertain. The [southern hostel group](https://www.google.com/maps/@18.0231,79.5552,18z/data=!3m1!1e3) informed the court layout of New Block Girls Hostel and the long axis of Vivekananda Scholars Hostel. Architectural details without photos are inferred.
- [Ku Canteen](https://www.google.com/maps/search/?api=1&query=Ku+Canteen+Kakatiya+University+Warangal) appears near Microbiology. Its roof shape and location replace the former placeholder. The exterior and counter are estimates. [Common Mess](https://www.google.com/maps/search/?api=1&query=Common+Mess+Kakatiya+University+Hanamkonda) is a separate hall behind Informatics. Its photos show long steel tables, a metal roof, high windows, blue lettering and a shaded entry. There is no verified separate girls’ canteen pin in this preview.
- [Administrative Building KU](https://www.google.com/maps/search/?api=1&query=Administrative+Building+KU+Hanamkonda), the project photograph and [campus gallery](https://collegedunia.com/college/57073-university-college-of-commerce-and-business-management-kakatiya-university-warangal/gallery) informed the glazing, palms and equestrian statue. The lawn, road fork, planted beds north of the auditorium, rocks west of the new PG hostel, Informatics orientation and shelter placement reflect satellite context and local feedback. The bus shelter, light mast, peacocks and exact planting are interpretations. Peacock Rocks is a preview label.
- A few model centres and porch dimensions have been adjusted to keep roads walkable. The east hostel drive is an approximate addition separate from the OpenStreetMap extract. The auxiliary building outlines near Informatics and Common Mess are suppressed where they would overlap the new approaches.

### Reference footage and expanded campus

The shared album and video clips were used to study proportions. No private photos, video clips or identifying details from the footage are embedded.

- The tour shows Vidyaranya's sign at 2m20s, the auditorium portico at 3m36s and the women's engineering college at 3m47s–4m01s. The [college listing](https://www.google.com/maps/search/?api=1&query=University+College+of+Engineering+and+Technology+for+Women+Kakatiya+University+Warangal) and [university page](https://dev.kakatiya.ac.in/about_college/12/college) establish its identity. The colour scheme uses the tour and painted façade in the gallery. The mapped U-shaped building west of the field replaces an anonymous footprint.
- The Phule entrance, central stage, stairwells and galleries are visible around 5m35s–6m20s. Personal clips show Babu's blue trim, raised open corridors, clotheslines and red-earth play area. Its sample room is a composite. Furnishings use details such as the cupboards visible around 6m33s in the tour. The auditorium seating, carpet, ceiling, stage and wall colours follow the two shorter clips. Its dimensions, entrance stairs, seat count and stage screen are estimates.
- The tour shows more than one dining space around 6m50s–7m33s. The named Common Mess photo shows the blue-bordered sign, low canopy, high windows and exposed roof trusses used here. The gym is the small roof southeast of Indoor Stadium in the supplied overhead view. Its façade is inferred. The Second Gate torana, Buddha pavilion and Informatics balcony use the four-image album. The sculpture in front of Administration uses the supplied left-facing profile.
- [KUCET](https://www.google.com/maps/search/?api=1&query=KUCET+Kakatiya+University+Hanamkonda) is north of the canal. Its model replaces the former illustrative engineering pin. [KUCET's hostel information](https://kucet.ac.in/hostels) describes three boys' blocks and women's blocks C and D. Exact locations are unverified. The women's blocks are shown near Padmakshi on local advice. The boys' location north of the teaching block is speculative.
- The [Warangal waterworks report](https://www.ircwash.org/sites/default/files/822-IN89-6472.pdf#page=129) identifies the Kakatiya Canal behind campus. The mapped bank road and overhead views inform the watercourse and bridge. Approximate walls follow the campus edge, with changes around the newer residences and breaks at roads. The hills form a continuous walking surface between roads. Their contours and heights, paving, water width and tree cover are artistic estimates.

## Data and implementation

`plan.json` contains an adapted extract © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). It contains the site boundary, ground, 122 building outlines and 93 road ways from the [map extract](https://api.openstreetmap.org/api/0.6/map?bbox=79.5428,18.019,79.564,18.0355). Coordinates are east and south in approximate metres from 18.026° N, 79.553° E, scaled by 105900 and 110700 metres per degree respectively. This file is the editable map data. The browser build embeds a copy.

`places.js` defines labels, camera anchors and confidence notes. `model.js` constructs the site, mapping and instance batches. `residences.js`, `north.js` and `parts.js` assemble courtyard wings, screens and smaller details. `dining.js` and `grounds.js` contain the food facilities, shelter, gardens, mast, statue and outcrop. `surfaces.js` handles road strips, foliage, surface grain, glazing and sky. `landmarks.js` builds individual structures with local +Z at the entrance. `landscape.js` builds the canal, bridge, compound walls and terrain. `colleges.js` models engineering, engineering hostels and the gym. `interiors.js`, `babu.js` and `phule.js` implement walkable spaces and viewpoints. `heritage.js` holds the Second Gate, Informatics porch and Buddha pavilion. The renderer suppresses background outlines overlapping the custom models. `main.js` controls camera, search and selection. Third-party web photographs were research references only. The Three.js MIT license is included in the browser build.
