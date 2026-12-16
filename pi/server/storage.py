import json
import os
import shutil
import tempfile
from contextlib import suppress
from datetime import datetime, timezone
from pathlib import Path
from typing import Any


def load_json(path: Path) -> Any:
    """Load and parse a UTF-8 JSON file."""
    return json.loads(path.read_text(encoding="utf-8"))


def save_json(path: Path, value: Any) -> None:
    """Atomically replace a JSON file using a temporary file in its directory."""
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary_path: Path | None = None

    try:
        with tempfile.NamedTemporaryFile(
            mode="w",
            encoding="utf-8",
            newline="\n",
            dir=path.parent,
            prefix=f".{path.name}.",
            suffix=".tmp",
            delete=False,
        ) as temporary_file:
            temporary_path = Path(temporary_file.name)
            json.dump(value, temporary_file, ensure_ascii=False, indent=2)
            temporary_file.write("\n")
            temporary_file.flush()
            os.fsync(temporary_file.fileno())

        os.replace(temporary_path, path)
    finally:
        if temporary_path is not None:
            with suppress(OSError):
                temporary_path.unlink()


def archive_corrupt_file(path: Path) -> Path:
    """Keep an unchanged copy of a file that cannot be safely loaded."""
    timestamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%S.%fZ")
    archive_path = path.with_name(f"{path.name}.corrupt-{timestamp}")
    suffix = 1
    while archive_path.exists():
        archive_path = path.with_name(f"{path.name}.corrupt-{timestamp}-{suffix}")
        suffix += 1

    shutil.copy2(path, archive_path)
    return archive_path