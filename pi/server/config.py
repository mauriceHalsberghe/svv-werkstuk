import os
from pathlib import Path

DATA_VERSION = 1
DATA_DIR = Path(
    os.environ.get("KEVIN_DATA_DIR", Path(__file__).resolve().parent / "data")
).expanduser().resolve()
TEAM_DATA_FILE = DATA_DIR / "teams.json"
DEV_MODE = os.environ.get("KEVIN_DEV") == "1"

# Keep these IDs in sync with pi/web/src/shared/avatar/avatarOptions.ts.
COLORS = ("green", "red", "orange", "blue", "yellow", "purple")
ANIMALS = ("rabbit", "mouse", "fox", "cow")
OBJECTS = ("hat", "glasses", "moustache", "crown")
STEPS = ("intro", "cables", "plugs", "birdhouses", "hill", "finale", "done")
HILL_EXERCISES = ("dance", "scream", "fly") 