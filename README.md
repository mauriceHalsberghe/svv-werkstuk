## Running the test setup (Windows)

The project has two parts that run at the same time during development:

- **Python server** (`pi/server`): reads the Arduino over USB serial and sends button presses to the page over a WebSocket on port 8000.
- **Frontend** (`pi/web`): a React + TypeScript app built with Vite.

### First time only

**Requirements:** Python 3 and [Node.js](https://nodejs.org) (LTS).

#### Server

1. Open a terminal in the project folder and go to the server folder:
   ```powershell
   cd pi\server
   ```
2. Create a virtual environment:
   ```powershell
   python -m venv .venv
   ```
3. Activate it (you should see `(.venv)` in the prompt):
   ```powershell
   .venv\Scripts\activate
   ```
4. Install the dependencies:
   ```powershell
   pip install aiohttp pyserial
   ```

#### Frontend

1. In a second terminal, go to the frontend folder:
   ```powershell
   cd pi\web
   ```
2. Install the dependencies (this creates `node_modules`):
   ```powershell
   npm install
   ```

### Every time

Use two terminals, both started from the project folder.

#### Terminal 1: server

1. If using the Arduino, plug it in with the buttons sketch uploaded, close the Arduino IDE Serial Monitor, and set its port:
   ```powershell
   $env:SERIAL_PORT = "COM13"
   ```
   Replace `COM13` with the port shown in the Arduino IDE under **Tools → Port**. Only one program can use the COM port at a time.
2. Start the server:
   ```powershell
   cd pi\server
   .venv\Scripts\activate
   python main.py
   ```
3. If using the Arduino, the terminal should print `Serial connected on COM13`. Without it, the terminal confirms serial input is disabled.

#### Terminal 2: frontend

1. Start the Vite dev server:
   ```powershell
   cd pi\web
   npm run dev
   ```
2. Open the URL it prints (usually http://localhost:5173) in the browser. Vite forwards the `/ws` WebSocket to the Python server on port 8000, so the server must be running.
3. Press an Arduino button, or use the keyboard. The terminal prints Arduino button input and the page reacts.
4. Stop both with `Ctrl+C`.

### Testing without the Arduino
- Leave `SERIAL_PORT` unset to use the keyboard:
  Backspace = undo, 1 / 2 / 3 = white buttons, Enter = ok.
- Or send a fake press:
  ```powershell
  curl.exe -X POST localhost:8000/fake/ok
  ```
  (actions: `undo`, `a1`, `a2`, `a3`, `ok`)

### Building for the Raspberry Pi

The Pi only needs the built files, not Node.js.

1. Build the frontend:
   ```powershell
   cd pi\web
   npm run build
   ```
   This creates `pi\web\dist`.
2. The Python server serves the contents of `pi\web\dist`. Unknown paths (like `/createteam`) must fall back to `index.html` so the router works after a reload.

### Project structure

```
svv-werkstuk
 ┣ docs
 ┣ firmware
 ┃ ┗ kevin-box          Arduino sketch
 ┣ pi
 ┃ ┣ deploy             Kiosk and service files
 ┃ ┣ server             Python server
 ┃ ┗ web                React frontend
 ┃ ┃ ┣ public           Static files
 ┃ ┃ ┗ src
 ┃ ┃ ┃ ┣ app            App and routes
 ┃ ┃ ┃ ┣ content        Dutch texts
 ┃ ┃ ┃ ┣ features       Screens and tasks
 ┃ ┃ ┃ ┗ shared         Reused components, input
 ┗ tools
```

### Troubleshooting

| Problem | Fix |
|---|---|
| `Access is denied` on the COM port | Close the Serial Monitor and any other program using the port |
| `could not open port` | Set `SERIAL_PORT` to the connected Arduino's port, or leave it unset for keyboard-only testing |
| `Address already in use` (port 8000) | An older server is still running; stop it with `Ctrl+C` |
| `No module named 'serial'` | The venv isn't active, or run `pip install pyserial` (not `serial`) |
| Can't upload a sketch | Stop the server first; it holds the COM port |
| PowerShell blocks `activate` | Run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once |
| `npm` is not recognized | Install Node.js and reopen the terminal |
| Page loads but buttons do nothing | The Python server isn't running, or Vite isn't proxying `/ws`; check `vite.config.ts` |
| `Invalid hook call` / duplicate React | Run `npm install` inside `pi\web` (not a parent folder), then `Remove-Item -Recurse -Force node_modules\.vite` and `npm run dev -- --force` |
| Works on Windows but not on the Pi | File names are case-sensitive on Linux; make sure import paths match the exact file names |