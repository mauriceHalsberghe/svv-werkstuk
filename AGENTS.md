# AGENTS.md - Kevin de Kievit puzzle box (`svv-werkstuk`)

Read this file first. It describes the project, the hardware, the game flow, the code, the folder structure, the conventions and the open decisions.

How to read the labels in this file:

- **[owner]** = stated by the project owner. Treat as requirements.
- **[snapshot]** = observed in the code snapshot (`svv-werkstuk.zip`, reviewed 2026-12-09). The owner has changed the folder layout since then, so always check the real files before relying on a detail.
- **[proposed]** = suggestion from a code review. NOT decided. Ask the owner before doing big refactors based on it.
- **[earlier]** = older idea from earlier conversations. Superseded wherever it conflicts with the current briefing.

If something is unclear, ask the owner. The owner explicitly invited questions.

---

## 1. Project in one paragraph [owner]

An interactive outdoor walk and treasure hunt ("schattentocht" / "zoektocht") for families with children, at the Gentbrugse Meersen (Ghent, Belgium). It is a summer activity, so it is always played in summer. The story: **Kevin de Kievit** (a lapwing bird) has lost his friends. After summer all birds must fly south together to overwinter, so he asks the family for help. The family walks to places in the area, does small assignments, and comes back to a **physical wooden birdhouse** that contains electronics and a Raspberry Pi. The birdhouse has a small screen with push buttons on the front and electronics for two assignments on the sides. At the end the children receive a gift: a laser-cut feather (pluim) keychain from a small drawer.

This is also a school project (see section 14).

## 2. Scope of this repository [owner]

- This repo = the **Arduino firmware** and the **Raspberry Pi code** (Python server + web UI shown on the box screen).
- The **navigation app is NOT in this repo**. It is a separate project: a website on the families' phones that is opened by scanning a QR code shown on the box screen, and that guides them to locations.
- The box receives **no data** from the app, and the Pi is not connected to the internet. Families scan QR codes that open specific URLs, with enough data in the parameters to tell the app what to do.

## 3. Languages and conventions [owner]

- **All code is English**: identifiers, comments, file names, commit messages, docs.
- **Only two things are Dutch**: Kevin's spoken/written lines and the UI text.
- **CSS is purely wireframe / low fidelity for now. Do not restyle or polish CSS** unless asked. Keep it working, not pretty.
- The owner develops on a **Windows PC** and tests on a phone with the **Chrome iOS app**. The Pi runs **Linux**, where file names are case-sensitive. Import paths must match file names exactly.
- The screen is a DSI touchscreen, but **touch is not used**. All input on the box is via physical buttons (and the hardware tasks). Keyboard input exists only for development.
- Target screen: **7 inch, 800x480**, shown on the Pi (kiosk).
- Be careful with dependencies: install web packages inside `pi/web` only (see known issues).
- When you show file trees to the owner, use the same box-drawing style as in section 8 (the owner finds dense text hard to read and prefers this format).

## 4. Glossary (Dutch <-> English)

| Dutch | English |
|---|---|
| zoektocht / schattentocht | treasure hunt |
| vogelhuisje | birdhouse (the wooden box is also a birdhouse) |
| kievit | (northern) lapwing, has a crest ("veer") on its head |
| bananenstekker / bananenbus | banana plug / banana jack |
| opdracht | assignment / task |
| inloggen | log in (here: enter your team avatar at the box) |
| pluim | feather / plume (the gift) |
| schuifje | small sliding drawer |
| heuvel | hill |
| speeltuintje | small playground |
| draaiknop | knob (here: a rotary encoder) |
| ledjes | LEDs |
| gezin | family |
| Start nieuw spel / Speel verder | Start new game / Continue |

## 5. Hardware

### The box [owner]

- Wooden **birdhouse, 30x30x30 cm**, painted or finished with wood lacquer.
- **Front:** 7 inch DSI touchscreen (800x480, with speakers) + 5 buttons, in order:
  1 red `undo`, 3 white `action`, 1 green `ok`. Input is via the buttons.
- **Left side:** banana plugs for assignment 1, with a visual (e.g. seasons) next to them.
- **Right side:** rotary encoder + 15-LED strip for assignment 2.
- **Back:** small sliding drawer holding the laser-cut feather keychain. Opening by servo or by hand is not decided yet.
- Runs on **battery power outdoors**. Ideal: a full day without recharging. For the current prototype 1-2 hours of runtime is enough for testing.
- The Raspberry Pi and the Arduino both run code from this repo.

### Materials list [owner, from the school "SVV 6" document]

- Raspberry Pi 5 (with active cooler)
- 7" monitor with speakers
- Arduino Uno R4
- 5 arcade buttons (1 red, 3 white, 1 green)
- 4 banana cables + 4 banana jacks (one end of each cable is fixed to the box)
- Plywood + frame planks
- Feather keychain: laser-cut (final briefing). [earlier] it was a 3D-printed pluim via the FabLab.
- Rotary encoder + LED strip with 15 LEDs for the counting task

### Input buttons (what the code currently knows) [snapshot]

Five logical buttons: `up`, `down`, `left`, `right`, `space` (space = confirm/select). On the Arduino they are on pins 2-6 (see section 7).

## 6. Game flow [owner]

Replace nothing here with assumptions: this is the owner's briefing, translated.

### 6.0 General rules [owner]

- Buttons and on-screen UI are visually joined, with lines around both.
- Login: 3 buttons, each toggles one part of the avatar.
- Idle timeout: a family that walks away is logged out after **30 seconds** without activity.
  - Activity = a button press, or turning the encoder / moving a banana plug during the task that uses it.
  - The timer pauses while Kevin is talking.
  - The QR code screen gets **2 minutes**.
  - Maybe show the countdown as a visual progress bar.
- Touching hardware at the wrong moment shows an angry Kevin.

[proposed] White 1 = color, 2 = animal, 3 = item. `ok` confirms, `undo` goes back.

### 6.1 Team creation (at the box)

- Several families can play at the same time, so every family gets an identifier: a **team = an avatar** made of **animal + color + item** (e.g. "green rabbit with hat").
- The family builds the avatar on the box screen with the buttons, then a **QR code** is shown.
- They scan the QR code with their phone. It opens the (separate) navigation website that guides them to specific places.
- After the QR code is scanned, the game can start.
- At the start screen there are two choices: start a new game (create a team, first white button) or continue with an existing team (login, third white button).

### 6.2 Intro

Kevin appears on screen and tells his story: he is looking for his friends, because after the summer all birds have to fly south together to overwinter. (Kevin's text is also meant to be read aloud by a voice.)

### 6.3 Assignment 1 - colors and months [owner]

1. The app guides the family to the bird statues in the forest. They walk back and log in.
2. They connect colors (left, fixed order) to months (right) with **4 cables and 4 jacks**. There are 2 possible solutions.
3. A visual next to the plugs shows, for example, the seasons.
4. When correct, Kevin says "Juist!" and points to the next assignment.

The pairs still have to be made. What the 4 jacks stand for (months, seasons, ...) is decided later.

Draft table from the UI/UX feedback. It has 6 colors, so it does not fit 4 cables yet. Do not hard-code it.

| Color | Months |
|---|---|
| Red | January, February |
| Yellow | April, May |
| Blue | March, June |
| Light blue | August, September |
| Orange | October, November |
| Green | July, December |

Decided later: players unplug before the next task, OR months are not always chronological
(then the screen shows a visual and there is no season sticker).

### 6.4 Assignment 2 - count the birdhouses [owner]

1. The app guides the family to the birdhouses. They count them, walk back and log in.
2. They enter the number with a **rotary encoder** (not a potentiometer).
3. The knob is round and cannot point at a value, so a 15-LED strip shows it.
4. There are 11 birdhouses. Holding 11 for about 2 s flashes green and Kevin says "Juist!".
5. Kevin then tells about the last assignment.

Birdhouse sticker or drawing on the circle, small ticks at e.g. 0, 5, 10.

[proposed] The count starts at 0 every time the task starts.

### 6.5 Assignment 3 - hill [owner]

1. Children choose: vogeldans, vogelschreeuw or vogelvlieg.
2. They go to the hill, do it and come back.
3. They log in and confirm with a button.
4. Screen asks: "Wil je nog een opdracht doen?"
   - Center white button = **yes**: the options show again, with finished ones greyed out. Back to step 1.
   - Green button = **no**: go straight to the finale.
5. When all 3 are done, go to the finale.

[proposed] One white button per choice. Label the green button "Nee, verder" on this screen, because green usually reads as "yes".

### 6.6 End [owner]

- Kevin and friends say "Mijn vriendjes hebben me gevonden!" and thank the family.
- A small **drawer slides open at the back** with a **laser-cut feather keychain** the children may keep as a gift. Servo or by hand is decided later, depending on how easy the servo is to install.

### 6.7 Earlier concept notes [earlier - only use if the owner confirms]

- Earlier stops were named: 1 "De Heuvel", 2 "De Vogelhuisjes", 3 "Het Speeltuintje" (playground with shapes and colors, Among Us style wire task). The final flow above reorders and reshapes these (the color task now uses bird statues in the forest).
- Reward title **"De Vogelhelden van de Gentbrugse Meersen"** plus a feather from Kevin.
- Considered a Makey Makey for the wires. The final design uses banana plugs with an Arduino.
- Story angle for the color task: the playful "gekleurde veren" (colored feathers) angle, not the ringed-birds/ornithologist angle.
- Start screen idea: a colored bird next to the QR code.
- Considered adding a 3rd qualifier (an adjective) to the team name.

## 7. Technical architecture

### 7.1 Data flow (current) [snapshot]

```
Arduino (buttons)
   |  USB serial, 115200 baud, one text line per press: "up" | "down" | "left" | "right" | "space"
   v
Python server  pi/server/main.py  (aiohttp + pyserial, port 8000)
   |  WebSocket /ws, JSON message: {"type": "<action>"}
   v
React app in the browser (Chromium kiosk on the Pi; localhost in development)
   ^
   |  Keyboard also emits actions (development)
```

### 7.2 Firmware [snapshot]

- Arduino sketch: 5 buttons on pins `2, 3, 4, 5, 6` mapped to `up, down, left, right, space`.
- `INPUT_PULLUP` (buttons wired to GND), 30 ms debounce, `Serial.begin(115200)`.
- Prints the action name on **press only** (no release events, no auto-repeat).
- A `firmware/kevin-box/` folder (`kevin-box.ino`, `config.h`) now exists in the owner's tree; its content was not seen. The old `firmware/buttons-controller/` is to be removed once its code lives in `kevin-box`.

### 7.3 Python server [snapshot]

- `pi/server/main.py`, `aiohttp` + `pyserial`. Listens on port 8000 (currently on all interfaces, `0.0.0.0`).
- Env var `SERIAL_PORT` (e.g. `COM13` on Windows). If unset, serial is disabled (keyboard only).
- Serial reader reconnects every 3 s on `SerialException`; each valid line is broadcast to all WebSocket clients.
- Routes:
  - `GET /ws` - WebSocket, server pushes `{"type": action}`; messages from the client are ignored.
  - `POST /fake/{action}` - dev tool to simulate a button press (actions: `up`, `down`, `left`, `right`, `space`; otherwise 400).
  - `GET /{tail}` - serves files from `pi/web/dist`; a missing path **with** a file extension is a real 404; a missing path without extension falls back to `index.html` (React router). Path traversal is blocked.
- No game state, no teams, no progress, no persistence on the server yet.

### 7.4 Frontend [snapshot]

- Stack: **React 19.3.1, TypeScript ~7.0.2, Vite 8.3.6, `@vitejs/plugin-react`, oxlint**, plus `react-router-dom` and `qrcode.react` (see known issue 1 about where they are installed). Scripts: `dev`, `build` (`tsc -b && vite build`), `lint` (`oxlint`), `preview`.
- Vite dev server proxies `/ws` to `ws://127.0.0.1:8000`. `resolve.dedupe` for react/react-dom is set in `vite.config.ts` (workaround for the duplicate React problem, see known issue 1).
- **Input abstraction**: `input.ts` exposes `onInput(listener)` and `startInput()`. It merges keyboard and WebSocket input into one `InputAction = 'up' | 'down' | 'left' | 'right' | 'space'`. Keyboard map: arrow keys, `Enter`/`NumpadEnter` -> `space`, `Space` -> `space`. The WebSocket reconnects after 1 s. `useInput(handler)` is the React hook screens use. `App` calls `startInput()` once.
- **Routes** (in `App`/`routes.tsx`): `/` -> Start, `/createteam` -> CreateTeam, `*` -> "Page not found". `Navigation` (bar with the five button icons) is always rendered.
- **Start screen**: title "Kevin zoekt zijn vrienden". Left -> `/createteam` ("Nog geen team? Start nieuw spel"). Right -> `/login` ("Al een team? Speel verder"). `/login` is not implemented yet.
- **CreateTeam screen**: three focusable pickers (color, animal, item). `up`/`down` change the focused option (wraps around), `left`/`right` move focus (wraps over 3), `space` creates the team and shows a QR code, `space` again navigates to `/start` (route not implemented yet). Random initial selection. Team name = `"<color> <animal> met <item>"`, lowercased Dutch labels (e.g. "groen konijn met hoed"). **Currently the QR code encodes this team-name text, not a URL.**
- **Avatar component**: props `color` (hex), `animal` (file name), `object` (file name). The animal SVG itself is recolored (CSS mask); the object is drawn as a black CSS-mask layer on the face. Each animal has a `faceWidth` and anchors (`top`, `eyes`, `mouth`) so objects sit on the face at the right y-position per animal.
- **Tooltips component**: five labels (`buttonLeft/Right/Space/Up/Down`) aligned with the button icons; empty ones render empty `<p>`.

### 7.5 Avatar options [snapshot]

| Colors (name -> hex) | Animals (name -> file; faceWidth; anchors) | Objects (name -> file; anchor) |
|---|---|---|
| Groen #38cd1e | Konijn rabbit.svg; 50; top 25, eyes 58, mouth 75 | Hoed hat.svg; top |
| Rood #c92424 | Muis mouse.svg; 55; top 15, eyes 55, mouth 75 | Bril glasses.svg; eyes |
| Oranje #f28c28 | Vos fox.svg; 60; top 15, eyes 58, mouth 75 | Snor moustache.svg; mouth |
| Blauw #2f80ed | Koe cow.svg; 60; top 14, eyes 48, mouth 70 | Kroon crown.svg; top |
| Geel #edd72f | | |
| Paars #a12fed | | |

6 x 4 x 4 = 96 possible teams. Animal SVGs live in `public/assets/avatar/animals/`, objects in `public/assets/avatar/objects/`. UI icons (arrows, space, chevrons) are in `public/assets/`.

### 7.6 Dev and run commands [owner, from the README]

First time:

```powershell
# server
cd pi\server
python -m venv .venv
.venv\Scripts\activate
pip install aiohttp pyserial     # a requirements.txt is planned

# frontend (always inside pi\web, never a parent folder)
cd pi\web
npm install
```

Every time (two terminals):

```powershell
# terminal 1 - server (set the port only if an Arduino is connected; close the Arduino Serial Monitor first)
$env:SERIAL_PORT = "COM13"          # the port shown in Arduino IDE under Tools > Port
cd pi\server
.venv\Scripts\activate
python main.py                      # prints "Serial connected on COM13", or that serial is disabled

# terminal 2 - frontend
cd pi\web
npm run dev                         # open the printed URL (usually http://localhost:5173)
```

Without an Arduino: leave `SERIAL_PORT` unset and use the keyboard (arrows, Enter/Space), or `curl.exe -X POST localhost:8000/fake/down`.

Build for the Pi: `npm run build` in `pi/web` creates `pi/web/dist`, which the Python server serves. The Pi does not need Node.js.

Troubleshooting (from the README):

| Problem | Fix |
|---|---|
| `Access is denied` on the COM port | Close the Serial Monitor / any other program using the port |
| `could not open port` | Set `SERIAL_PORT` to the Arduino's port, or unset it for keyboard-only |
| `Address already in use` (8000) | An older server is still running; stop it |
| `No module named 'serial'` | venv not active, or `pip install pyserial` (not `serial`) |
| Can't upload a sketch | Stop the server first; it holds the COM port |
| PowerShell blocks `activate` | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once |
| `npm` not recognized | Install Node.js, reopen the terminal |
| Buttons do nothing in the page | Server not running, or Vite is not proxying `/ws` |
| `Invalid hook call` / duplicate React | `npm install` inside `pi\web` only; see known issue 1 |
| Works on Windows, not on the Pi | Linux is case-sensitive; fix import paths / file names |

## 8. Folder structure

### 8.1 Current structure (the owner's tree) [owner]

Organize by **task/feature**, not by file type. Create folders only when you add the first file to them (do not scaffold empty folders). `main.py` can stay one file until game logic is added.

```
svv-werkstuk
 ┣ docs
 ┃ ┣ briefing.md
 ┃ ┣ protocol.md
 ┃ ┗ wiring.md
 ┣ firmware
 ┃ ┗ kevin-box
 ┃ ┃ ┣ kevin-box.ino
 ┃ ┃ ┣ config.h
 ┃ ┃ ┣ buttons.h
 ┃ ┃ ┣ buttons.cpp
 ┃ ┃ ┣ plugs.h
 ┃ ┃ ┣ plugs.cpp
 ┃ ┃ ┣ knob.h
 ┃ ┃ ┣ knob.cpp
 ┃ ┃ ┣ drawer.h
 ┃ ┃ ┗ drawer.cpp
 ┣ pi
 ┃ ┣ deploy
 ┃ ┃ ┣ kevin-server.service
 ┃ ┃ ┗ kiosk.sh
 ┃ ┣ server
 ┃ ┃ ┣ game
 ┃ ┃ ┃ ┣ tasks
 ┃ ┃ ┃ ┃ ┣ birdhouses.py
 ┃ ┃ ┃ ┃ ┣ hill.py
 ┃ ┃ ┃ ┃ ┗ plugs.py
 ┃ ┃ ┃ ┣ progress.py
 ┃ ┃ ┃ ┣ session.py
 ┃ ┃ ┃ ┗ teams.py
 ┃ ┃ ┣ config.py
 ┃ ┃ ┣ hardware.py
 ┃ ┃ ┣ main.py
 ┃ ┃ ┣ requirements.txt
 ┃ ┃ ┗ storage.py
 ┃ ┣ web
 ┃ ┃ ┣ public
 ┃ ┃ ┃ ┣ assets
 ┃ ┃ ┃ ┃ ┣ audio
 ┃ ┃ ┃ ┃ ┃ ┗ kevin
 ┃ ┃ ┃ ┃ ┣ avatar
 ┃ ┃ ┃ ┃ ┃ ┣ animals
 ┃ ┃ ┃ ┃ ┃ ┗ objects
 ┃ ┃ ┃ ┃ ┗ kevin
 ┃ ┃ ┃ ┗ favicon.svg
 ┃ ┃ ┣ src
 ┃ ┃ ┃ ┣ app
 ┃ ┃ ┃ ┃ ┣ App.tsx
 ┃ ┃ ┃ ┃ ┣ main.tsx
 ┃ ┃ ┃ ┃ ┗ routes.tsx
 ┃ ┃ ┃ ┣ content
 ┃ ┃ ┃ ┃ ┣ kevin.nl.ts
 ┃ ┃ ┃ ┃ ┗ ui.nl.ts
 ┃ ┃ ┃ ┣ features
 ┃ ┃ ┃ ┃ ┣ angry-kevin
 ┃ ┃ ┃ ┃ ┃ ┗ AngryKevin.tsx
 ┃ ┃ ┃ ┃ ┣ finale
 ┃ ┃ ┃ ┃ ┃ ┗ Finale.tsx
 ┃ ┃ ┃ ┃ ┣ intro
 ┃ ┃ ┃ ┃ ┃ ┗ Intro.tsx
 ┃ ┃ ┃ ┃ ┣ start
 ┃ ┃ ┃ ┃ ┃ ┣ Start.css
 ┃ ┃ ┃ ┃ ┃ ┗ Start.tsx
 ┃ ┃ ┃ ┃ ┣ tasks
 ┃ ┃ ┃ ┃ ┃ ┣ birdhouses
 ┃ ┃ ┃ ┃ ┃ ┃ ┣ BirdhousesTask.css
 ┃ ┃ ┃ ┃ ┃ ┃ ┗ BirdhousesTask.tsx
 ┃ ┃ ┃ ┃ ┃ ┣ hill
 ┃ ┃ ┃ ┃ ┃ ┃ ┣ HillChoice.tsx
 ┃ ┃ ┃ ┃ ┃ ┃ ┣ HillTask.css
 ┃ ┃ ┃ ┃ ┃ ┃ ┗ HillTask.tsx
 ┃ ┃ ┃ ┃ ┃ ┗ plugs
 ┃ ┃ ┃ ┃ ┃ ┃ ┣ PlugsTask.css
 ┃ ┃ ┃ ┃ ┃ ┃ ┗ PlugsTask.tsx
 ┃ ┃ ┃ ┃ ┗ team
 ┃ ┃ ┃ ┃ ┃ ┣ CreateTeam.css
 ┃ ┃ ┃ ┃ ┃ ┣ CreateTeam.tsx
 ┃ ┃ ┃ ┃ ┃ ┗ Login.tsx
 ┃ ┃ ┃ ┣ shared
 ┃ ┃ ┃ ┃ ┣ Avatar
 ┃ ┃ ┃ ┃ ┃ ┣ Avatar.css
 ┃ ┃ ┃ ┃ ┃ ┣ Avatar.tsx
 ┃ ┃ ┃ ┃ ┃ ┗ avatarOptions.ts
 ┃ ┃ ┃ ┃ ┣ ButtonBar
 ┃ ┃ ┃ ┃ ┃ ┣ ButtonBar.css
 ┃ ┃ ┃ ┃ ┃ ┗ ButtonBar.tsx
 ┃ ┃ ┃ ┃ ┣ input.ts
 ┃ ┃ ┃ ┃ ┣ socket.ts
 ┃ ┃ ┃ ┃ ┗ useInput.ts
 ┃ ┃ ┃ ┗ index.css
 ┃ ┃ ┣ .gitignore
 ┃ ┃ ┣ .oxlintrc.json
 ┃ ┃ ┣ index.html
 ┃ ┃ ┣ package-lock.json
 ┃ ┃ ┣ package.json
 ┃ ┃ ┣ README.md
 ┃ ┃ ┣ tsconfig.app.json
 ┃ ┃ ┣ tsconfig.json
 ┃ ┃ ┣ tsconfig.node.json
 ┃ ┃ ┗ vite.config.ts
 ┃ ┗ .gitignore
 ┣ tools
 ┃ ┗ fake-arduino.py
 ┣ .gitattributes
 ┣ .gitignore
 ┗ README.md
```

### 8.2 Planned moves [proposed]

- `screens/Start.tsx` + `styles/Start.css` -> `features/start/`
- `screens/CreateTeam.tsx` + `styles/CreateTeam.css` -> `features/team/`
- `consts/avatar.ts` -> `shared/Avatar/avatarOptions.ts` (used by CreateTeam and Login)
- `components/Navigation.tsx` + `styles/Navigation.css` -> `shared/ButtonBar/` (also replaces `Tooltips`)
- Delete `screens/`, `components/`, `consts/`, `styles/` and the empty `src/assets` (static files stay in `public/assets`)
- Merge `pi/system` into `pi/deploy`
- Delete `firmware/buttons-controller` once `kevin-box/buttons.*` has its code
- Co-locate each CSS file with its component and import it in that component (do not also `@import` it in `index.css`)

### 8.3 Per-task structure [proposed]

Every assignment follows the same screen lifecycle, one folder per task under `features/tasks/`:

`login (shared Login screen) -> explain (Kevin) -> input (hardware) -> success (Kevin line + hint to the next location)`

| Task | Frontend folder | Server module | Firmware module | Hardware |
|---|---|---|---|---|
| 1 colors and months | `features/tasks/plugs` | `game/tasks/plugs.py` | `plugs.*` | 4 banana cables + 4 jacks (left side) |
| 2 birdhouses | `features/tasks/birdhouses` | `game/tasks/birdhouses.py` | `knob.*` | rotary encoder + 15-LED strip (right side) |
| 3 hill | `features/tasks/hill` | `game/tasks/hill.py` | none | no hardware check (choose, login, confirm) |
| Finale | `features/finale` | - | `drawer.*` | drawer at the back |

## 9. Proposed architecture [proposed - confirm with the owner]

### 9.1 Responsibilities

- **Server = source of truth** for teams, progress and puzzle answers (answers such as "11 birdhouses" and the correct color-month pairs belong in server config, not scattered in the UI).
- **Frontend** renders state and handles screen flow; it receives hardware input via the WebSocket.
- **Arduino stays dumb**: it reads sensors and gives instant local feedback (e.g. LEDs follow the knob), the Pi validates answers.

### 9.2 Team model

- Use language-independent IDs, e.g. `green-rabbit-hat`; use Dutch labels only for display ("groen konijn met hoed").
- Suggested shape: `team = { id, avatar: {color, animal, object}, step: 'intro' | 'plugs' | 'birdhouses' | 'hill' | 'finale' | 'done', hillDone: [] }` (`hillDone` greys out finished exercises).
- The server rejects taken avatar combinations (96 combos). The random default in CreateTeam must not pre-select a taken one.
- Login = rebuild the avatar with the 3 white buttons (6.0), then match it to a registered team.
- Persist progress (atomic write to a temp file + `os.replace`, or SQLite), because the box runs on battery and may lose power.
- The idle timeout (6.0) returns to the Start screen so the next family does not find a half-finished screen.
- The QR code should encode a URL, e.g. `https://<nav-app>/?team=green-rabbit-hat` (put the base URL in a config constant). Communication is one-way (section 2); after each task the box could show a new QR such as `?team=...&step=2`.

### 9.3 Protocol (replaces "type = button name")

Arduino -> Pi, one ASCII line each:

```
hello kevin-box 1
btn undo|a1|a2|a3|ok
plugs 3 1 0 2        # for color cable 1..4: the jack it is in (1-4), 0 = none
knob 11              # encoder count, 0..15
```

Pi -> Arduino:

```
leds win | leds off
knob reset
drawer open
```

Pi -> browser (WebSocket JSON): `{type:'input', button:'ok'}`, `{type:'plugs', pairs:[...]}`, `{type:'knob', value:11}`, `{type:'state', ...}` (send a full state snapshot on connect).

- Buttons are events; plugs and knob are **state**. Resend state on change and about once per second so a page reload or a missed message does not matter.
- Also add a heartbeat/hello so the server can detect a dead Arduino. Document the final protocol in `docs/protocol.md`.

### 9.4 Hardware design notes

Pin budget: an Uno-class board has about 20 usable I/O pins. 15 separate LEDs do not fit next to everything else, so use one WS2812/NeoPixel strip of 15 LEDs on one pin (check library support for the Uno R4; limit brightness for current). Example map (NOT decided):

| Function | Example pins |
|---|---|
| 5 buttons | D2-D6 (existing) |
| Color cables (scan outputs) | D7-D10 |
| Jacks (inputs with pull-up) | A0-A3 |
| Rotary encoder (CLK, DT) | A4-A5 |
| LED strip data | D11 |
| Drawer servo (if used) | D12 |

- **Task 1 (plugs):** with 4 cables (fixed at one end) and 4 jacks, scan like a keypad: set all cable pins to high-Z, drive one LOW at a time and read the four jack pins. A LOW read means that cable is in that jack. This avoids shorts and allows partial feedback ("3 of 4 correct"). Report all pairs; two plugs in one jack must not break anything.
- **Task 2 (rotary encoder):** read it without blocking, debounce the signals, clamp the count to 0..15 and reset it to 0 when the task starts. Holding 11 for about 2 s counts as the answer (6.4).
- **Finale (drawer):** if a servo is used, keep a manual release as fallback. Give the servo its own supply or enough current (it sags the 5 V rail).
- Debounced buttons need release events and auto-repeat (hold to scroll) for some screens; add them.

### 9.5 Kevin dialogue and audio

- Put all Kevin lines in `content/kevin.nl.ts` (id -> Dutch text + audio file id) and UI texts in `content/ui.nl.ts`. Audio files go in `public/assets/audio/kevin/`.
- Prefer **pre-rendered audio files** over runtime text-to-speech. Chromium must be started with `--autoplay-policy=no-user-gesture-required` so sound plays without a click.
- Set `<html lang="nl">`.

### 9.6 Deployment on the Pi

- Chromium in kiosk mode, started automatically; server as a systemd service with `Restart=always`; files in `pi/deploy/`.
- Use a stable serial path such as `/dev/serial/by-id/...` instead of a fixed port (on Linux the Uno R4 shows up as e.g. `/dev/ttyACM0`; the user must be in the `dialout` group).
- Bind the server to `127.0.0.1` (Chromium runs on the Pi itself) or only enable `/fake/*` in a dev mode.
- A build-and-copy step for `dist` (the Pi does not build the frontend).
- Consider a safe-shutdown button and battery behavior.

### 9.7 Dev tooling

- Extend the existing `/fake/{action}` idea: add `tools/fake-arduino.py` (speaks the same serial protocol) or a `POST /fake` with a JSON body, so every task screen can be built without hardware.

### 9.8 Other practical points

- **Sunlight:** a 7" screen outdoors is hard to read. Use high contrast, a short QR URL with a quiet zone, and plan a shade hood on the birdhouse.
- **Color blindness:** about 8% of boys cannot tell red from green. The task 1 colors and avatar colors include red and green, so add a shape or pattern cue on the cables/jacks (and keep text labels).
- Avoid confusion between the avatar colors and the task 1 colors (decide with the owner whether the palettes should differ).

## 10. Known issues [snapshot - verify first, some may already be fixed in the owner's newer tree]

2. **CSS import case mismatch (verified).** `Start.tsx` imported `../styles/start.css` and `CreateTeam.tsx` imported `../styles/createTeam.css`, but the files are `Start.css` and `CreateTeam.css`. Works on Windows, fails on Linux (the Pi). The same CSS was also loaded twice (`@import` in `index.css` and TSX imports): keep one. Use `git mv` for case changes.
3. **Dead routes.** `/login` (Start, right) and `/start` (CreateTeam, space after QR) have no route and show "Page not found".
4. **QR code encodes the team name, not a URL**, and team identity is Dutch display text (see 9.2).
5. **Server listens on `0.0.0.0` (verified)** and `POST /fake/*` is open to the network.
6. **Fragile serial reader (reasoned, not reproduced).** `broadcast()` runs inside `serial_reader()`; if one WebSocket send raises (a client dropping mid-send) it is not a `SerialException`, so the reader task can die silently and buttons stop working until restart. Wrap per-client sends, catch broad exceptions in the reader, and log them.
7. Smaller: `useInput.ts` assigns `ref.current` during render (flagged by oxlint); `input.ts` does `JSON.parse` without a guard; unused `Anchor` interface in `consts/avatar.ts`; `lang="en"` in `index.html`; five empty `<p>` in Tooltips; English `alt` texts on UI images; no release events/auto-repeat in firmware.
8. Repo hygiene: empty root `.gitignore` (`__pycache__` and stray `node_modules` not ignored), no `requirements.txt`, mixed CRLF/LF line endings (add `.gitattributes` with `* text=auto eol=lf`), unmodified Vite template in `pi/web/README.md`, the `.venv` and `node_modules` were included in the zip.
9. Layout was not rendered during review. Layout at 800x480 should be checked in the browser (several `rem`/`vh` sizes and absolutely positioned nav/tooltips may overlap). Lock the test viewport to 800x480 even though the CSS is wireframe for now.

## 11. Open questions / pending decisions

The owner decides these later:

- Task 1: what do the 4 jacks stand for (months, seasons, ...)?
- Task 1: unplug first, or non-chronological months?
- Drawer: servo or by hand? Depends on how easy the servo is to install.

Still to be worked out:

- Task 1: which 4 colors, and which pairs form the 2 solutions?
- Task 1: what do families learn at the bird statues so they can make the pairs?
- Which URLs and parameters do the QR codes use?

## 12. Suggested roadmap [proposed]

1. Cleanup (about an hour): known issues 1-6, `.gitignore`, `.gitattributes`, `requirements.txt`.
2. Decide the team ID model, the protocol and where the answers live; write `docs/protocol.md`.
3. Prove the risky hardware on the bench before polishing screens: rotary encoder + LED strip first, then the plug matrix. Build `tools/fake-arduino.py` so the screens can be built in parallel.
4. Build one end-to-end vertical slice: create team -> QR -> intro -> assignment 2 -> success. Then clone the pattern for assignments 1 and 3.
5. Kevin dialogue + audio (`content/`).
6. Persistence, login by avatar, idle reset.
7. Pi deployment early: Chromium kiosk, systemd, stable serial path, build-and-copy step for `dist`.
8. Finale: drawer mechanism.

## 13. Rules for agents working in this repo

- Follow section 3 (English code, Dutch only for Kevin's lines and UI text, no CSS polishing).
- Check the real files before relying on any [snapshot] detail.
- Do not treat [proposed] items as decisions. For big refactors or moves, propose first and ask.
- Do not scaffold empty folders; create a folder when its first file exists.
- Keep the input abstraction (`input.ts` / `useInput.ts` / `/fake/{action}`); every new input type must also work without hardware.
- Keep hardware-facing logic simple and non-blocking (no `delay()` in firmware loops).
- Fix paths with exact case (Linux). Use `git mv` for case-only renames.
- Never commit `.venv`, `node_modules`, `dist` or `__pycache__`.
- When creating or changing anything user-visible, remember the screen is 800x480, button-controlled (touch is not used), outdoors, used by children and parents.

## 14. School project context [owner]

- School assignment **"SVV 6 - Bouwplan, materialen en visuele richting"**. It needs a materials table with columns: Nr, Installatie, Categorie, Materiaal, Aantal, Bron/eigenaar, Prijs, Levertijd, Alternatief. Sources to search: Amazon, Gotron, AliExpress.
- Visual identity (huisstijl) is based on the Gentbrugse Meersen info boards: deep green `#0E6B4F`, orange accent `#F76C02`, a Poppins-like sans-serif, informal "je" tone. (The current CSS is still wireframe; apply this only when the owner asks for visual design.)
- Last known step of the assignment: "Technische aanpak" - a block diagram per touchpoint with concrete choices, the biggest technical uncertainty, and a small feasibility test to run in a dps1 workshop on campus. The next step is a moodboard (3-5 keywords, 12-20 elements grouped with annotations and sources, one clear direction; guidelines first, no visual yet).
- There was also earlier work on the web page as a CodePen prototype (vanilla JS modules with qrcodejs): color and animal menus navigated with up/down/left/right/space, space generating a QR of the selected "Color Animal" text; a small custom pushState router (left -> `/createteam`, right -> `/login`). It was then converted to the current Vite + React + TypeScript app.
- The Arduino buttons already work locally via USB serial (`COM13` on the owner's PC) into the Python server and over the WebSocket into the page on `localhost:8000`.