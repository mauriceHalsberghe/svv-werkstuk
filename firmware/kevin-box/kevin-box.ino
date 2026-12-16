#include "config.h"
#include "buttons.h"
#include "knob.h"
#include "plugs.h"

void setup() {
  Serial.begin(SERIAL_BAUD);
  buttonsBegin();
  knobBegin();
  plugsBegin();
}

void loop() {
  buttonsUpdate();
  knobUpdate();
  plugsUpdate();
}
