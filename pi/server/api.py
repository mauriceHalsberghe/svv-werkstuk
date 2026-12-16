import json
from collections.abc import Awaitable, Callable
from typing import Any

from aiohttp import web

from config import DEV_MODE
from game.teams import (
    EmptyPatch,
    InvalidAvatar,
    InvalidHillDone,
    InvalidStep,
    StorageError,
    TeamNotFound,
    TeamStore,
    TeamTaken,
)

TEAM_STORE_KEY = web.AppKey("team_store", TeamStore)


class ApiError(Exception):
    def __init__(self, status: int, code: str, message: str) -> None:
        self.status = status
        self.code = code
        self.message = message


@web.middleware
async def _api_error_middleware(
    request: web.Request,
    handler: Callable[[web.Request], Awaitable[web.StreamResponse]],
) -> web.StreamResponse:
    try:
        return await handler(request)
    except ApiError as error:
        return _error(error.status, error.code, error.message)
    except InvalidAvatar:
        return _error(400, "invalid_avatar", "The avatar contains an unknown value.")
    except TeamTaken:
        return _error(409, "team_taken", "A team with this avatar already exists.")
    except TeamNotFound:
        return _error(404, "team_not_found", "No team matches this id or avatar.")
    except InvalidStep:
        return _error(400, "invalid_step", "The requested step is not valid.")
    except InvalidHillDone:
        return _error(400, "invalid_hill_done", "hillDone must contain known exercises.")
    except EmptyPatch:
        return _error(400, "empty_patch", "At least one supported field is required.")
    except StorageError:
        return _error(500, "storage_error", "Team data could not be saved.")


def _error(status: int, code: str, message: str) -> web.Response:
    return web.json_response(
        {"error": code, "message": message},
        status=status,
    )


async def _json_object(request: web.Request) -> dict[str, Any]:
    try:
        value = await request.json()
    except (json.JSONDecodeError, UnicodeDecodeError, web.HTTPBadRequest) as error:
        raise ApiError(400, "invalid_json", "The request body must be a JSON object.") from error
    if not isinstance(value, dict):
        raise ApiError(400, "invalid_json", "The request body must be a JSON object.")
    return value


async def list_teams(request: web.Request) -> web.Response:
    teams = await request.app[TEAM_STORE_KEY].list()
    return web.json_response({"teams": [team.to_dict() for team in teams]})


async def get_team(request: web.Request) -> web.Response:
    team = await request.app[TEAM_STORE_KEY].get(request.match_info["id"])
    return web.json_response(team.to_dict())


async def create_team(request: web.Request) -> web.Response:
    payload = await _json_object(request)
    team = await request.app[TEAM_STORE_KEY].create(payload.get("avatar"))
    return web.json_response(team.to_dict(), status=201)


async def login_team(request: web.Request) -> web.Response:
    payload = await _json_object(request)
    team = await request.app[TEAM_STORE_KEY].login(payload.get("avatar"))
    return web.json_response(team.to_dict())


async def update_team(request: web.Request) -> web.Response:
    payload = await _json_object(request)
    unknown_fields = set(payload) - {"step", "hillDone"}
    if unknown_fields:
        raise ApiError(400, "unknown_field", "The patch contains an unsupported field.")
    if not payload:
        raise ApiError(400, "empty_patch", "At least one supported field is required.")

    update_values: dict[str, object] = {}
    if "step" in payload:
        update_values["step"] = payload["step"]
    if "hillDone" in payload:
        update_values["hill_done"] = payload["hillDone"]
    team = await request.app[TEAM_STORE_KEY].update(
        request.match_info["id"], **update_values
    )
    return web.json_response(team.to_dict())


async def delete_team(request: web.Request) -> web.Response:
    await request.app[TEAM_STORE_KEY].delete(request.match_info["id"])
    return web.Response(status=204)


async def delete_teams(request: web.Request) -> web.Response:
    await request.app[TEAM_STORE_KEY].clear()
    return web.Response(status=204)


async def teams_collection(request: web.Request) -> web.Response:
    if request.method == "GET":
        return await list_teams(request)
    if request.method == "POST":
        return await create_team(request)
    if request.method == "DELETE" and DEV_MODE:
        return await delete_teams(request)
    if request.method == "DELETE":
        return await api_not_found(request)
    return _error(405, "method_not_allowed", "This method is not supported.")


async def team_item(request: web.Request) -> web.Response:
    if request.method == "GET":
        return await get_team(request)
    if request.method == "PATCH":
        return await update_team(request)
    if request.method == "DELETE" and DEV_MODE:
        return await delete_team(request)
    if request.method == "DELETE":
        return await api_not_found(request)
    return _error(405, "method_not_allowed", "This method is not supported.")


async def api_not_found(_: web.Request) -> web.Response:
    return _error(404, "not_found", "The requested API endpoint does not exist.")


def setup_routes(app: web.Application) -> None:
    app.middlewares.append(_api_error_middleware)
    app.add_routes(
        [
            web.route("*", "/api/teams", teams_collection),
            web.post("/api/teams/login", login_team),
            web.route("*", "/api/teams/{id}", team_item),
        ]
    )
    app.add_routes(
        [
            web.route("*", "/api", api_not_found),
            web.route("*", "/api/{tail:.*}", api_not_found),
        ]
    )
