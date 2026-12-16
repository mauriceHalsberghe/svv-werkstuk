import asyncio
import contextlib
import json
import os
from pathlib import Path

import serial
from aiohttp import web

from api import TEAM_STORE_KEY, setup_routes
from config import TEAM_DATA_FILE
from game.teams import TeamStore

SERIAL_PORT = os.getenv("SERIAL_PORT")
BAUD = 115200
VALID = {"undo", "a1", "a2", "a3", "ok"}

DIST_DIR = (Path(__file__).parent.parent / "web" / "dist").resolve()
clients = set()


async def broadcast(action):
    msg = json.dumps({"type": action})
    for ws in list(clients):
        if not ws.closed:
            await ws.send_str(msg)


async def ws_handler(request):
    ws = web.WebSocketResponse()
    await ws.prepare(request)
    clients.add(ws)
    try:
        async for _ in ws:
            pass
    finally:
        clients.discard(ws)
    return ws


async def fake(request):
    action = request.match_info["action"]
    if action not in VALID:
        return web.Response(status=400, text=f"unknown action, use one of: {sorted(VALID)}\n")
    await broadcast(action)
    return web.Response(text=f"sent {action}\n")


async def spa(request):
    """Serve a built file if it exists, otherwise index.html (for client-side routes)."""
    rel = request.match_info["tail"]
    candidate = (DIST_DIR / rel).resolve()

    if rel and candidate.is_file() and DIST_DIR in candidate.parents:
        return web.FileResponse(candidate)

    # A missing file with an extension (e.g. /assets/typo.svg) is a real 404,
    # not a route for the React router
    if Path(rel).suffix:
        raise web.HTTPNotFound()

    return web.FileResponse(DIST_DIR / "index.html")


async def serial_reader():
    loop = asyncio.get_running_loop()
    while True:
        try:
            with serial.Serial(SERIAL_PORT, BAUD, timeout=1) as ser:
                print(f"Serial connected on {SERIAL_PORT}")
                while True:
                    line = await loop.run_in_executor(None, ser.readline)
                    action = line.decode(errors="ignore").strip()
                    if action in VALID:
                        print("button:", action)
                        await broadcast(action)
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