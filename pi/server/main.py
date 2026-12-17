import asyncio
import contextlib
import json
import os
from pathlib import Path

import serial
from aiohttp import WSMsgType, web

from api import TEAM_STORE_KEY, setup_routes
from config import TEAM_DATA_FILE
from game.tasks.birdhouses import knob_command, parse_knob_line
from game.tasks.plugs import parse_plugs
from game.teams import TeamStore

SERIAL_PORT = os.getenv("SERIAL_PORT")
BAUD = 115200
VALID = {"undo", "a1", "a2", "a3", "ok"}

DIST_DIR = (Path(__file__).parent.parent / "web" / "dist").resolve()
clients = set()

# Latest hardware state (plugs, knob), so a page that opens or reloads
# gets it immediately instead of waiting for the next change.
latest_state = {}

# The open serial connection to the Arduino, or None while it is not connected
serial_port = None


async def broadcast_message(message):
    text = json.dumps(message)
    for ws in list(clients):
        if ws.closed:
            continue
        try:
            await ws.send_str(text)
        except Exception as e:  # one dropping client must not break the others or the serial reader
            print(f"Could not send to a client: {e}")


async def broadcast(action):
    await broadcast_message({"type": action})


async def send_to_arduino(line):
    ser = serial_port
    if ser is None:
        print(f"Arduino not connected, dropped: {line}")
        return
    loop = asyncio.get_running_loop()
    try:
        await loop.run_in_executor(None, ser.write, f"{line}\n".encode("ascii"))
    except (serial.SerialException, OSError) as e:
        print(f"Could not send {line!r} to the Arduino: {e}")


async def handle_browser_message(raw):
    """A command from the page for the Arduino, e.g. {"type": "knob", "mode": "correct"}."""
    try:
        message = json.loads(raw)
    except ValueError:
        return
    if not isinstance(message, dict):
        return

    line = knob_command(message)
    if line is not None:
        print("to arduino:", line)
        await send_to_arduino(line)


async def ws_handler(request):
    ws = web.WebSocketResponse()
    await ws.prepare(request)
    clients.add(ws)
    try:
        for message in list(latest_state.values()):
            await ws.send_str(json.dumps(message))
        async for msg in ws:
            if msg.type == WSMsgType.TEXT:
                await handle_browser_message(msg.data)
    finally:
        clients.discard(ws)
    return ws


async def fake(request):
    action = request.match_info["action"]
    if action not in VALID:
        return web.Response(status=400, text=f"unknown action, use one of: {sorted(VALID)}\n")
    await broadcast(action)
    return web.Response(text=f"sent {action}\n")


# Files in public/ (audio, images) keep the same name in every build, so the
# browser must re-check them; otherwise Chromium keeps playing an old .mp3.
# Unchanged files get a cheap 304 reply.
NO_CACHE = {"Cache-Control": "no-cache"}


async def spa(request):
    """Serve a built file if it exists, otherwise index.html (for client-side routes)."""
    rel = request.match_info["tail"]
    candidate = (DIST_DIR / rel).resolve()

    if rel and candidate.is_file() and DIST_DIR in candidate.parents:
        return web.FileResponse(candidate, headers=NO_CACHE)

    # A missing file with an extension (e.g. /assets/typo.svg) is a real 404,
    # not a route for the React router
    if Path(rel).suffix:
        raise web.HTTPNotFound()

    return web.FileResponse(DIST_DIR / "index.html", headers=NO_CACHE)


async def handle_serial_line(text):
    """Handle one line from the Arduino: a button name, "plugs a b c d", "knob N" or "lock N"."""
    if text in VALID:
        print("button:", text)
        await broadcast(text)
        return

    if text.startswith("plugs"):
        plugs = parse_plugs(text)
        if plugs is None:
            print(f"Ignored bad plugs line: {text!r}")
            return
        message = {"type": "plugs", "plugs": plugs}
        # The Arduino may repeat the same state every second; only log changes
        if latest_state.get("plugs") != message:
            print("plugs:", plugs)
        latest_state["plugs"] = message
        await broadcast_message(message)
        return

    knob = parse_knob_line(text)
    if knob is None:
        return
    kind, value = knob

    if kind == "knob":
        message = {"type": "knob", "position": value}
        if latest_state.get("knob") != message:
            print("knob:", value)
        latest_state["knob"] = message
        await broadcast_message(message)
    else:  # "lock": the knob was pressed, this is an event and not a state
        print("knob pressed, answer:", value)
        await broadcast_message({"type": "knobLock", "value": value})


async def serial_reader():
    global serial_port
    loop = asyncio.get_running_loop()
    while True:
        try:
            with serial.Serial(SERIAL_PORT, BAUD, timeout=1, write_timeout=1) as ser:
                print(f"Serial connected on {SERIAL_PORT}")
                serial_port = ser
                try:
                    while True:
                        line = await loop.run_in_executor(None, ser.readline)
                        text = line.decode(errors="ignore").strip()
                        if not text:
                            continue
                        try:
                            await handle_serial_line(text)
                        except Exception as e:  # a bad line must not stop the reader
                            print(f"Could not handle {text!r}: {e}")
                finally:
                    serial_port = None
        except serial.SerialException as e:
            print(f"Serial problem: {e} - retrying in 3s")
            await asyncio.sleep(3)


async def start_background(app):
    app[TEAM_STORE_KEY] = await asyncio.to_thread(TeamStore.load, TEAM_DATA_FILE)
    if SERIAL_PORT:
        app["serial_task"] = asyncio.create_task(serial_reader())
    else:
        app["serial_task"] = None
        print("Serial input disabled; use the keyboard.")


async def stop_background(app):
    task = app["serial_task"]
    if task is not None:
        task.cancel()
        with contextlib.suppress(asyncio.CancelledError):
            await task


app = web.Application()
app.on_startup.append(start_background)
app.on_cleanup.append(stop_background)
setup_routes(app)
app.add_routes([
    web.get("/ws", ws_handler),
    web.post("/fake/{action}", fake),
    web.get("/{tail:.*}", spa),
])

if __name__ == "__main__":
    if not (DIST_DIR / "index.html").exists():
        print("No frontend build found. Run 'npm run build' in pi/web, "
              "or use the Vite dev server (npm run dev) during development.")
    web.run_app(app, port=8000)