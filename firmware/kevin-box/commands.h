#pragma once

// Call on every loop(). Reads lines from the Pi without blocking and runs them:
//   knob reset     count back to 0, LEDs off
//   knob correct   lit LEDs green, then the strip goes dark
//   knob wrong     lit LEDs red, then the count shows again
// Unknown lines are ignored.
void commandsUpdate();