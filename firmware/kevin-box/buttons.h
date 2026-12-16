#pragma once

// Call once from setup()
void buttonsBegin();

// Call on every loop(). Prints the action name (for example "a1") on a new
// serial line when a button is pressed.
void buttonsUpdate();