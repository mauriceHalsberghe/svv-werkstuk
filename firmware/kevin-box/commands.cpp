#include "commands.h"
#include <Arduino.h>
#include <string.h>
#include "knob.h"

static char line[32];
static uint8_t length = 0;
static bool tooLong = false;

static void run(const char* command) {
  if (strcmp(command, "knob reset") == 0) knobReset();
  else if (strcmp(command, "knob correct") == 0) knobResult(true);
  else if (strcmp(command, "knob wrong") == 0) knobResult(false);
}

void commandsUpdate() {
  while (Serial.available() > 0) {
    char c = (char)Serial.read();

    if (c == '\n') {
      if (!tooLong) {
        line[length] = '\0';
        run(line);
      }
      length = 0;
      tooLong = false;
    } else if (c != '\r') {
      if (length < sizeof(line) - 1) line[length++] = c;
      else tooLong = true;  // throw the whole line away
    }
  }
}