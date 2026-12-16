#include "plugs.h"
#include "config.h"

static uint8_t current[NUM_PLUGS];   // latest scan
static uint8_t reported[NUM_PLUGS];  // last state sent to the Pi
static unsigned long changedAt;
static unsigned long lastAnnounce;


// Pulls one cable LOW and returns the jack that follows (0 = none).
// The other cables stay inputs, so two outputs can never short each other.
static uint8_t scanCable(uint8_t cable) {
  pinMode(PLUG_CABLE_PINS[cable], OUTPUT);
  digitalWrite(PLUG_CABLE_PINS[cable], LOW);
  delayMicroseconds(PLUG_SETTLE_US);

  uint8_t found = 0;
  for (uint8_t j = 0; j < NUM_PLUGS; j++) {
    if (digitalRead(PLUG_JACK_PINS[j]) == LOW) {
      found = j + 1;
      break;
    }
  }

  pinMode(PLUG_CABLE_PINS[cable], INPUT);
  return found;
}

static void announce() {
  Serial.print("plugs");
  for (uint8_t i = 0; i < NUM_PLUGS; i++) {
    Serial.print(' ');
    Serial.print(reported[i]);
  }
  Serial.println();
}

void plugsBegin() {
  for (uint8_t i = 0; i < NUM_PLUGS; i++) {
    pinMode(PLUG_CABLE_PINS[i], INPUT);
    pinMode(PLUG_JACK_PINS[i], INPUT_PULLUP);
    current[i] = 0;
    reported[i] = 0;
  }
  changedAt = 0;
}

void plugsUpdate() {
  bool changed = false;

  for (uint8_t i = 0; i < NUM_PLUGS; i++) {
    uint8_t jack = scanCable(i);
    if (jack != current[i]) {
      current[i] = jack;
      changed = true;
    }
  }

  if (changed) {
    changedAt = millis();
    return;
  }
  
  if (millis() - changedAt < PLUG_STABLE_MS) return;

  // Send a change right away, otherwise repeat the state once per second
  bool differs = memcmp(current, reported, sizeof(current)) != 0;
  if (!differs && millis() - lastAnnounce < 1000) return;

  memcpy(reported, current, sizeof(current));
  announce();
  lastAnnounce = millis();
}