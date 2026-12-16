LED_COUNT = 15  # the knob count is 0..15


def parse_knob_line(line: str) -> tuple[str, int] | None:
    """Parse a knob line from the Arduino.

    "knob 11" -> ("knob", 11)   the count changed
    "lock 11" -> ("lock", 11)   the knob was pressed with this count
    Returns None if the line is not a valid knob line.
    """
    parts = line.split()
    if len(parts) != 2 or parts[0] not in ("knob", "lock"):
        return None
    try:
        value = int(parts[1])
    except ValueError:
        return None
    if not 0 <= value <= LED_COUNT:
        return None
    return parts[0], value


KNOB_MODES = {"reset", "correct", "wrong"}


def knob_command(message: dict) -> str | None:
    """Turn a message from the page into the line for the Arduino.

    {"type": "knob", "mode": "correct"} -> "knob correct"
    Only known modes are passed on, never raw text from the browser.
    """
    if message.get("type") != "knob":
        return None
    mode = message.get("mode")
    if isinstance(mode, str) and mode in KNOB_MODES:
        return f"knob {mode}"
    return None