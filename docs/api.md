# Teams API

The server stores teams locally in `pi/server/data/teams.json`. Team IDs are
derived from the avatar as `<color>-<animal>-<object>`.

| Method | Path | Body | Success | Errors |
|---|---|---|---|---|
| GET | `/api/teams` | - | `200` with `{"teams": [...]}` | - |
| GET | `/api/teams/{id}` | - | `200` with a team | `404 team_not_found` |
| POST | `/api/teams` | Avatar object | `201` with a team | `400 invalid_json`, `invalid_avatar`; `409 team_taken` |
| POST | `/api/teams/login` | Avatar object | `200` with a team | `400 invalid_json`, `invalid_avatar`; `404 team_not_found` |
| PATCH | `/api/teams/{id}` | `step` and/or `hillDone` | `200` with a team | `400 invalid_json`, `empty_patch`, `unknown_field`, `invalid_step`, `invalid_hill_done`; `404 team_not_found` |
| DELETE | `/api/teams/{id}` | - | `204` (development only) | `404 team_not_found` |
| DELETE | `/api/teams` | - | `204` (development only) | - |

Development-only routes are enabled with `KEVIN_DEV=1`. Errors are JSON objects
with an `error` code and English `message`.

Create a team or log in using the same avatar body:

```json
{
  "avatar": {
    "color": "green",
    "animal": "rabbit",
    "object": "hat"
  }
}
```

The created team is returned in this shape:

```json
{
  "id": "green-rabbit-hat",
  "avatar": {
    "color": "green",
    "animal": "rabbit",
    "object": "hat"
  },
  "step": "intro",
  "hillDone": [],
  "createdAt": "2026-12-12T10:00:00Z",
  "updatedAt": "2026-12-12T10:00:00Z"
}
```

Patchable fields are `step` (`intro`, `cables`, `plugs`, `birdhouses`, `hill`,
`finale`, or `done`) and `hillDone` (a list containing `dance`, `scream`, or
`fly`).
Repeated `hillDone` values are reduced to their first occurrence.
