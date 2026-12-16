NUM_PLUGS = 4


def parse_plugs(line: str) -> list[int] | None:
    """Turn the Arduino line "plugs 2 0 4 1" into the list the screen wants.

    Arduino: for cables 1..4, the jack each one is in (0 = not plugged in).
    Screen:  for jacks 1..4, the cable that is in it (0 = empty).
    "plugs 2 0 4 1" -> [4, 1, 0, 3]
    Returns None if the line is not a valid plugs line.
    """
    parts = line.split()
    if len(parts) != NUM_PLUGS + 1 or parts[0] != "plugs":
        return None
    try:
        jack_of_cable = [int(p) for p in parts[1:]]
    except ValueError:
        return None
    if any(not 0 <= jack <= NUM_PLUGS for jack in jack_of_cable):
        return None

    cable_in_jack = [0] * NUM_PLUGS
    for cable, jack in enumerate(jack_of_cable, start=1):
        # Two cables in one jack: the lower cable number wins
        if jack and not cable_in_jack[jack - 1]:
            cable_in_jack[jack - 1] = cable
    return cable_in_jack