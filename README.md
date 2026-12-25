# NAMMA BENGALURU 360 · ನಮ್ಮ ಬೆಂಗಳೂರು 360 (+ ಮೈಸೂರು 360)

A browser-based 3D open-world city & life simulator of **Bengaluru ⇄ Mysuru**, built with Three.js (WebGL2).
No install, no server costs — it runs entirely in the player's browser on PC, laptop, tablet and phone.

## What's inside
- **Bengaluru (N/S/E/W):** Bidadi & Kengeri (Mysore Road) → Vijayanagar, Rajajinagar, Malleswaram → Majestic / KSR Station / Kempegowda Bus Station → Vidhana Soudha, Cubbon Park, MG Road / Brigade Road, Church Street → Lalbagh Glass House, Jayanagar, Koramangala → Indiranagar 100 Ft Road, KR Puram, Outer Ring Road, Whitefield → Hebbal flyover & lake, Yelahanka, Devanahalli, Kempegowda International Airport (terminal, runways, planes taking off, Statue of Prosperity).
- **Bengaluru–Mysuru Expressway corridor:** Ramanagara (silk cocoon market), Channapatna (toy town), Maddur (vada), Mandya (sugar factory), Srirangapatna (temple & fort walls), toll plaza, welcome arches.
- **Mysuru 360:** Mysuru Palace with night illumination and a Dasara elephant procession, Jayamarthanda gate, Devaraja Market & clock tower, St. Philomena's Church, Mysuru Zoo & Karanji Lake, Chamundi Hills (drivable ghat road, temple, Nandi), Kukkarahalli Lake, Saraswathipuram, Gokulam, Vijayanagar, Tech Park, KRS Brindavan Gardens musical fountain, Mysuru Junction, ring road.
- **100% Kannada signage** (with English sub-labels) and **yellow-and-red Karnataka flags**, bunting and "ಸಿರಿಗನ್ನಡಂ ಗೆಲ್ಗೆ" banners across circles and avenues.
- **Vehicles:** auto-rickshaws, BMTC buses, cars, SUVs, bikes, bicycles, Mysuru tongas, intercity buses — all with randomly generated **fictional** `KA-xx-XX-xxxx` plates (yellow plates for commercial vehicles). Keep-left Indian traffic, pedestrians, cows and street dogs.
- **Namma Metro:** Purple, Green and Blue (Airport) lines on elevated viaducts + **Bengaluru–Mysuru intercity rail**. Buy a ticket at any station and ride with automatic interchanges.
- **Enterable places:** darshinis, bakeries, cafes, pubs (live band), malls (food court, cinema, shops), stores, railway station concourses, airport terminal (check-in), tech-park offices (work a shift), temples (ring the bell), Palace Durbar Hall.
- **Life sim & missions:** money (₹), energy, 11 missions (filter coffee, auto driver, metro ride, catch the flight, thatte idli delivery, Mysuru Dasara trip, Chamundi climb, KRS fountain, techie day, Mysore Pak gift, explorer), area discovery, fast travel from the map.
- **Real-time atmosphere:** sun follows your device clock; Bengaluru-style afternoon showers with wet reflective roads, thunder, morning mist, golden hour, glowing night city. Override in Settings (time slider, speed, weather, quick scenes).
- **Controls:** keyboard + mouse, gamepad/joystick, touch (virtual joystick), tilt steering on phones — selectable in Settings.
- **Music & sound:** procedural Carnatic-fusion or Lo-fi Bengaluru background music, engines, horns (auto "peep-peep"!), rain, birds, temple bells — no audio files needed.
- **Languages:** ಕನ್ನಡ / English / हिन्दी.
- **Wellness:** pauses with a rest reminder at **1 hour** ("You have been playing for 1 hour. Please stop and take a rest.") and a stronger break reminder at **2 hours**. Test buttons are in Settings.
- **Graphics:** ACES filmic tone mapping, soft shadows, bloom on lights & signs, reflections, light shafts, fog; Auto/Low/Medium/High/Ultra-4K quality with chunk streaming and automatic downgrade if FPS drops.

## Controls
| Action | Keyboard / Mouse | Gamepad | Touch |
|---|---|---|---|
| Move / drive | W A S D / arrows | Left stick, RT/LT | Left joystick (or tilt + GAS/BRAKE) |
| Look | Mouse (click to lock) | Right stick | Swipe right side |
| Run / boost | Shift | RB / L3 | ⇧ |
| Jump / handbrake | Space | A | ⤒ |
| Enter / exit / interact | E | X or Y | E |
| Horn | H | B | 📯 |
| Map · Missions · Pause | M · J · P/Esc | Back · D-pad up · Start | 🗺 · 🎯 · ⏸ |
| Camera view · Talk · Fullscreen | C · T · F | R3 | 🎥 |

## Run it on your computer
The game uses ES modules, so open it through a small web server (double-clicking `index.html` will not work):
1. Install Python (python.org) if you don't have it.
2. Open a terminal in this folder and run: `python -m http.server 8000`
3. Open **http://localhost:8000** in Chrome, Edge or Firefox.

## Publish free on GitHub Pages (no coding)
1. Sign in at github.com → **New repository** → name it `namma-bengaluru-360` → Public → **Create repository**.
2. On the new repo page click **uploading an existing file**, drag **all files and folders** from this unzipped folder into the page (keep the folder structure), then **Commit changes**.
3. Go to **Settings → Pages** → Source: **Deploy from a branch** → Branch: `main` / `(root)` → **Save**.
4. After 1–2 minutes your game is live at `https://<your-username>.github.io/namma-bengaluru-360/` — share that link. On phones it can be installed to the home screen (PWA), and tilt steering works there because the site is HTTPS.

## Project structure
```
index.html               UI shell, HUD, menus, touch controls
styles.css               UI styling
main.js                  renderer, real-time sky/sun/weather, player, camera, game loop, saving, auto quality
bengaluru_corridor.js    world map data (both cities + expressway), roads, hills, lakes, buildings, chunk streaming, collisions
kannada_signage_flags.js Kannada font loading, sign atlas, Karnataka flags, bunting, welcome arches
landmarks_malls.js       procedural landmarks, malls and enterable buildings
metro_trains.js          Namma Metro lines, stations, trains, route planning, rides, intercity rail
vehicles_plates.js       vehicle models, driving physics, fictional KA number plates, people models
npcs_traffic.js          keep-left traffic, pedestrians, cows & dogs, Kannada small talk
interiors_missions.js    interiors, shop menus, economy, missions
ui_wellness.js           i18n, HUD, minimap, full map, fast travel, settings, shops, metro tickets, 1h/2h rest alerts
audio.js                 Web Audio music & sound effects
controls.js              keyboard/mouse, gamepad, touch, tilt input
sw.js, manifest.webmanifest   offline PWA support
vendor/                  Three.js r170 (MIT) + add-ons
assets/                  logo, icons, Noto Sans Kannada font (SIL Open Font License)
```

## Notes
- Geography is a compressed, stylised recreation: directions and neighbourhood order follow the real cities, distances are shortened so the whole Bengaluru ⇄ Mysuru trip is playable.
- Every number plate is randomly generated and fictional; shop, mall and business names are generic or invented.
- Licences: Three.js — MIT (`vendor/THREE_LICENSE.txt`); Noto Sans Kannada — SIL Open Font License 1.1.
