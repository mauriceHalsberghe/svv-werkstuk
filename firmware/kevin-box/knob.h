#pragma once

// Call once from setup()
void knobBegin();

// Call on every loop(). Reads the rotary encoder (without blocking), lights
// that many LEDs of the strip and prints "knob <number>" on a serial line
// each time the number changes.
// Pressing the knob down locks in the answer: prints "lock <number>" and
// ignores turning for KNOB_LOCK_MS. A press at 0 does nothing.
void knobUpdate();

// Back to 0 (all LEDs off). Not used yet; meant for when the Pi starts the task.
void knobReset();
