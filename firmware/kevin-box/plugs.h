#pragma once

// Call once from setup()
void plugsBegin();

// Call on every loop(). When the connections change, prints "plugs a b c d":
// for cables 1 to 4, the number of the jack it is in (0 = not plugged in).
// Example: "plugs 2 0 4 1".
void plugsUpdate();
