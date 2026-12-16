#pragma once

// Call once from setup()
void knobBegin();

// Call on every loop(). Reads the rotary encoder (without blocking), lights
// that many LEDs of the strip and prints "knob <number>" on a serial line
// each time the number changes.
// Pressing the knob locks in the answer: prints "lock <number>", the lit LEDs
// turn white and turning is ignored until the Pi answers with knobResult()
// (or KNOB_LOCK_MS has passed). A press at 0 does nothing.
void knobUpdate();

// The Pi's verdict on the locked answer. The lit LEDs turn green (correct) or
// red (wrong) for KNOB_RESULT_MS. Correct then ends with knobReset(), wrong
// goes back to showing the count.
void knobResult(bool correct);

// Back to 0 (all LEDs off), prints "knob 0". The Pi sends this when the task starts.
void knobReset();