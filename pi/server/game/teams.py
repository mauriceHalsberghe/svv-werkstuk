import asyncio
import logging
from dataclasses import dataclass, replace
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

from config import ANIMALS, COLORS, DATA_VERSION, HILL_EXERCISES, OBJECTS, STEPS
from storage import archive_corrupt_file, load_json, save_json

logger = logging.getLogger(__name__)
_MISSING = object()


class TeamError(Exception):
    """Base class for team-domain errors."""


class InvalidAvatar(TeamError):
    pass


class TeamTaken(TeamError):
    pass


class TeamNotFound(TeamError):
    pass


class InvalidStep(TeamError):
    pass


class InvalidHillDone(TeamError):
    pass


class EmptyPatch(TeamError):
    pass


class StorageError(TeamError):
    pass


class InvalidStoredTeam(ValueError):
    pass


@dataclass(frozen=True)
class Avatar:
    color: str
    animal: str
    object: str

    def to_dict(self) -> dict[str, str]:
        return {
            "color": self.color,
            "animal": self.animal,
            "object": self.object,
        }


@dataclass(frozen=True)
class Team:
    id: str
    avatar: Avatar
    step: str
    hill_done: tuple[str, ...]
    created_at: str
    updated_at: str

    def to_dict(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "avatar": self.avatar.to_dict(),
            "step": self.step,
            "hillDone": list(self.hill_done),
            "createdAt": self.created_at,
            "updatedAt": self.updated_at,
        }


def _utc_timestamp(previous: str | None = None) -> str:
    now = datetime.now(timezone.utc)
    if previous is not None:
        previous_time = datetime.fromisoformat(previous[:-1] + "+00:00")
        if now <= previous_time:
            now = previous_time + timedelta(microseconds=1)
    return now.isoformat(timespec="microseconds").replace(
        "+00:00", "Z"
    )


def _team_sort_key(team: Team) -> tuple[datetime, str]:
    created_at = datetime.fromisoformat(team.created_at[:-1] + "+00:00")
    return created_at, team.id


def _validated_avatar(value: object) -> Avatar:
    if not isinstance(value, dict) or set(value) != {"color", "animal", "object"}:
        raise InvalidAvatar

    color = value["color"]
    animal = value["animal"]
    item = value["object"]
    if (
        not isinstance(color, str)
        or color not in COLORS
        or not isinstance(animal, str)
        or animal not in ANIMALS
        or not isinstance(item, str)
        or item not in OBJECTS
    ):
        raise InvalidAvatar

    return Avatar(color=color, animal=animal, object=item)


def _validate_timestamp(value: object) -> str:
    if not isinstance(value, str) or not value.endswith("Z"):
        raise InvalidStoredTeam("timestamp must be an ISO 8601 UTC value ending in Z")
    try:
        parsed = datetime.fromisoformat(value[:-1] + "+00:00")
    except ValueError as error:
        raise InvalidStoredTeam("timestamp is not valid ISO 8601") from error
    if parsed.utcoffset() != timezone.utc.utcoffset(parsed):
        raise InvalidStoredTeam("timestamp must be UTC")
    return value


def _team_from_dict(value: object) -> Team:
    expected_keys = {
        "id",
        "avatar",
        "step",
        "hillDone",
        "createdAt",
        "updatedAt",
    }
    if not isinstance(value, dict) or set(value) != expected_keys:
        raise InvalidStoredTeam("team has an invalid structure")

    try:
        avatar = _validated_avatar(value["avatar"])
    except InvalidAvatar as error:
        raise InvalidStoredTeam("team avatar is invalid") from error

    team_id = f"{avatar.color}-{avatar.animal}-{avatar.object}"
    if value["id"] != team_id:
        raise InvalidStoredTeam("team id does not match its avatar")
    step = value["step"]
    if step == "task-1-cables":
        step = "cables"
    if not isinstance(step, str) or step not in STEPS:
        raise InvalidStoredTeam("team step is invalid")

    hill_done = value["hillDone"]
    if (
        not isinstance(hill_done, list)
        or any(
            not isinstance(item, str) or item not in HILL_EXERCISES
            for item in hill_done
        )
        or len(hill_done) != len(set(hill_done))
    ):
        raise InvalidStoredTeam("team hillDone is invalid")

    return Team(
        id=team_id,
        avatar=avatar,
        step=step,
        hill_done=tuple(hill_done),
        created_at=_validate_timestamp(value["createdAt"]),
        updated_at=_validate_timestamp(value["updatedAt"]),
    )


class TeamStore:
    def __init__(
        self,
        path: Path,
        teams: dict[str, Team] | None = None,
        load_error: Exception | None = None,
    ) -> None:
        self._path = path
        self._teams = teams if teams is not None else {}
        self._load_error = load_error
        self._lock = asyncio.Lock()

    @classmethod
    def load(cls, path: Path) -> "TeamStore":
        path.parent.mkdir(parents=True, exist_ok=True)
        try:
            data = load_json(path)
        except FileNotFoundError:
            return cls(path)
        except (UnicodeDecodeError, ValueError) as error:
            return cls._recover_corrupt(path, f"could not parse JSON: {error}")
        except OSError as error:
            logger.error("Could not read team data at %s: %s", path, error)
            return cls(path, load_error=error)

        if (
            not isinstance(data, dict)
            or set(data) != {"version", "teams"}
            or type(data["version"]) is not int
            or data["version"] != DATA_VERSION
            or not isinstance(data["teams"], list)
        ):
            return cls._recover_corrupt(path, "the file structure or version is invalid")

        teams: dict[str, Team] = {}
        invalid_entries = 0
        for raw_team in data["teams"]:
            try:
                team = _team_from_dict(raw_team)
                if team.id in teams:
                    raise InvalidStoredTeam("team id is duplicated")
                teams[team.id] = team
            except InvalidStoredTeam:
                invalid_entries += 1

        if invalid_entries:
            return cls._archive_and_continue(
                path,
                teams,
                f"{invalid_entries} invalid team entr{'y' if invalid_entries == 1 else 'ies'}",
            )
        return cls(path, teams)

    @classmethod
    def _recover_corrupt(cls, path: Path, reason: str) -> "TeamStore":
        return cls._archive_and_continue(path, {}, reason)

    @classmethod
    def _archive_and_continue(
        cls, path: Path, teams: dict[str, Team], reason: str
    ) -> "TeamStore":
        try:
            archive_path = archive_corrupt_file(path)
        except OSError as error:
            logger.error(
                "Team data is invalid at %s (%s), and its backup failed: %s",
                path,
                reason,
                error,
            )
            return cls(path, teams, load_error=error)

        logger.warning(
            "Team data at %s is invalid (%s); original saved to %s.",
            path,
            reason,
            archive_path,
        )
        return cls(path, teams)

    async def list(self) -> list[Team]:
        async with self._lock:
            return sorted(self._teams.values(), key=_team_sort_key)

    async def get(self, team_id: str) -> Team:
        async with self._lock:
            team = self._teams.get(team_id)
            if team is None:
                raise TeamNotFound
            return team

    async def create(self, avatar_value: object) -> Team:
        async with self._lock:
            avatar = _validated_avatar(avatar_value)
            team_id = f"{avatar.color}-{avatar.animal}-{avatar.object}"
            if team_id in self._teams:
                raise TeamTaken

            now = _utc_timestamp()
            team = Team(
                id=team_id,
                avatar=avatar,
                step=STEPS[0],
                hill_done=(),
                created_at=now,
                updated_at=now,
            )
            self._teams[team_id] = team
            try:
                self._save()
            except StorageError:
                del self._teams[team_id]
                raise
            return team

    async def find_by_avatar(self, avatar_value: object) -> Team:
        async with self._lock:
            avatar = _validated_avatar(avatar_value)
            team_id = f"{avatar.color}-{avatar.animal}-{avatar.object}"
            team = self._teams.get(team_id)
            if team is None:
                raise TeamNotFound
            return team

    async def login(self, avatar_value: object) -> Team:
        return await self.find_by_avatar(avatar_value)

    async def update(
        self,
        team_id: str,
        *,
        step: object = _MISSING,
        hill_done: object = _MISSING,
    ) -> Team:
        if step is _MISSING and hill_done is _MISSING:
            raise EmptyPatch

        async with self._lock:
            current = self._teams.get(team_id)
            if current is None:
                raise TeamNotFound

            changes: dict[str, object] = {
                "updated_at": _utc_timestamp(current.updated_at)
            }
            if step is not _MISSING:
                if not isinstance(step, str) or step not in STEPS:
                    raise InvalidStep
                changes["step"] = step
            if hill_done is not _MISSING:
                if (
                    not isinstance(hill_done, list)
                    or any(
                        not isinstance(item, str) or item not in HILL_EXERCISES
                        for item in hill_done
                    )
                ):
                    raise InvalidHillDone
                changes["hill_done"] = tuple(dict.fromkeys(hill_done))

            updated = replace(current, **changes)
            self._teams[team_id] = updated
            try:
                self._save()
            except StorageError:
                self._teams[team_id] = current
                raise
            return updated

    async def delete(self, team_id: str) -> None:
        async with self._lock:
            team = self._teams.pop(team_id, None)
            if team is None:
                raise TeamNotFound
            try:
                self._save()
            except StorageError:
                self._teams[team_id] = team
                raise

    async def clear(self) -> None:
        async with self._lock:
            previous = self._teams
            self._teams = {}
            try:
                self._save()
            except StorageError:
                self._teams = previous
                raise

    def _save(self) -> None:
        if self._load_error is not None:
            raise StorageError("team storage is unavailable") from self._load_error
        data = {
            "version": DATA_VERSION,
            "teams": [
                team.to_dict()
                for team in sorted(self._teams.values(), key=_team_sort_key)
            ],
        }
        try:
            save_json(self._path, data)
        except (OSError, TypeError, ValueError, UnicodeError) as error:
            raise StorageError("could not save team data") from error