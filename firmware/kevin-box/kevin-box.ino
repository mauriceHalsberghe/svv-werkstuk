#include "config.h"
#include "buttons.h"
#include "commands.h"
#include "knob.h"
#include "plugs.h"

void setup() {
  Serial.begin(SERIAL_BAUD);
  buttonsBegin();
  knobBegin();
  plugsBegin();
}

void loop() {
  commandsUpdate();
  buttonsUpdate();
  knobUpdate();
  plugsUpdate();
}