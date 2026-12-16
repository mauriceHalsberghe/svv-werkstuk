#include "buttons.h"
#include "config.h"

static bool lastState[NUM_BUTTONS];
static unsigned long lastChange[NUM_BUTTONS];

void buttonsBegin() {
  for (uint8_t i = 0; i < NUM_BUTTONS; i++) {
    pinMode(BUTTON_PINS[i], INPUT_PULLUP);
    lastState[i] = HIGH;
    lastChange[i] = 0;
  }
}

void buttonsUpdate() {
  for (uint8_t i = 0; i < NUM_BUTTONS; i++) {
    bool state = digitalRead(BUTTON_PINS[i]);
    if (state != lastState[i] && millis() - lastChange[i] > DEBOUNCE_MS) {
      lastChange[i] = millis();
      lastState[i] = state;
      if (state == LOW) {
        Serial.println(BUTTON_ACTIONS[i]);
      }
    }
  }
}