#include "knob.h"
#include "config.h"
#include <Adafruit_NeoPixel.h>

static Adafruit_NeoPixel strip(KNOB_NUM_LEDS, KNOB_LED_PIN, NEO_GRB + NEO_KHZ800);

static uint8_t lastAB;
static int8_t quarterSteps;
static uint8_t count;

// Push switch (debounced) and lock state.
static bool swLastState;
static unsigned long swLastChange;
static bool locked;
static unsigned long lockedAt;
static unsigned long lockMs;   // how long the current lock lasts
static uint32_t lockColor;     // color of the lit LEDs while locked
static bool clearAfterLock;    // correct answer: the strip goes dark when the lock ends

// Fractional rotation accumulator:
// 24 encoder clicks = KNOB_NUM_LEDS increments.
static int16_t rotationUnits = 0;

static const int16_t ENCODER_CLICKS_PER_TURN = 24;

// Index = (previous state << 2) | new state.
static const int8_t TRANSITION[16] = {
   0, -1, +1,  0,
  +1,  0,  0, -1,
  -1,  0,  0, +1,
   0, +1, -1,  0
};

static uint8_t readAB() {
  uint8_t clk = (digitalRead(KNOB_CLK_PIN) == HIGH) ? 1 : 0;
  uint8_t dt = (digitalRead(KNOB_DT_PIN) == HIGH) ? 1 : 0;
  return (clk << 1) | dt;
}

static void showLeds() {
  uint32_t color = locked
    ? lockColor
    : Adafruit_NeoPixel::Color(KNOB_COLOR_R, KNOB_COLOR_G, KNOB_COLOR_B);

  for (uint8_t i = 0; i < KNOB_NUM_LEDS; i++) {
    strip.setPixelColor(i, i < count ? color : 0);
  }

  strip.show();
}

static void announce() {
  showLeds();
  Serial.print("knob ");
  Serial.println(count);
}

static void startLock(unsigned long ms, uint32_t color, bool clearAfter) {
  locked = true;
  lockedAt = millis();
  lockMs = ms;
  lockColor = color;
  clearAfterLock = clearAfter;
  showLeds();
}

static void updateSwitch() {
  bool state = digitalRead(KNOB_SW_PIN);

  if (state == swLastState || millis() - swLastChange <= DEBOUNCE_MS) return;

  swLastState = state;
  swLastChange = millis();

  if (state == LOW && !locked && count > 0) {
    startLock(
      KNOB_LOCK_MS,
      Adafruit_NeoPixel::Color(KNOB_LOCK_COLOR_R, KNOB_LOCK_COLOR_G, KNOB_LOCK_COLOR_B),
      false
    );
    Serial.print("lock ");
    Serial.println(count);
  }
}

void knobBegin() {
  pinMode(KNOB_CLK_PIN, INPUT_PULLUP);
  pinMode(KNOB_DT_PIN, INPUT_PULLUP);
  pinMode(KNOB_SW_PIN, INPUT_PULLUP);

  lastAB = readAB();
  quarterSteps = 0;
  rotationUnits = 0;
  count = 0;
  swLastState = HIGH;
  swLastChange = 0;
  locked = false;
  lockMs = KNOB_LOCK_MS;
  clearAfterLock = false;

  strip.begin();
  strip.setBrightness(KNOB_BRIGHTNESS);
  strip.clear();
  strip.show();
}

void knobUpdate() {
  updateSwitch();

  if (locked && millis() - lockedAt >= lockMs) {
    locked = false;

    if (clearAfterLock) {
      clearAfterLock = false;
      knobReset();  // prints "knob 0" and switches the LEDs off
    } else {
      showLeds();
    }
  }

  uint8_t ab = readAB();

  // Ignore turning while locked, but keep track of the encoder position.
  if (locked) {
    lastAB = ab;
    quarterSteps = 0;
    return;
  }

  if (ab == lastAB) return;

  quarterSteps += TRANSITION[(lastAB << 2) | ab];
  lastAB = ab;

  int8_t click = 0;

  if (quarterSteps >= KNOB_STEPS_PER_CLICK) click = +1;
  if (quarterSteps <= -KNOB_STEPS_PER_CLICK) click = -1;

  if (click != 0 || ab == 0b11) {
    quarterSteps = 0;
  }

  if (click == 0) return;

  // Prevent going below zero.
  if (click < 0 && count == 0) {
    rotationUnits = 0;
    return;
  }

  // Each encoder click represents KNOB_NUM_LEDS / 24
  // of one LED increment.
  rotationUnits += click * KNOB_NUM_LEDS;

  // Enough accumulated rotation for another LED.
  if (rotationUnits >= ENCODER_CLICKS_PER_TURN) {
    rotationUnits -= ENCODER_CLICKS_PER_TURN;

    // After the last LED, reset to zero.
    count = (count >= KNOB_NUM_LEDS) ? 0 : count + 1;

    announce();
  }
  else if (rotationUnits <= -ENCODER_CLICKS_PER_TURN) {
    rotationUnits += ENCODER_CLICKS_PER_TURN;

    if (count > 0) {
      count--;
      announce();
    }
    else {
      rotationUnits = 0;
    }
  }
}

void knobResult(bool correct) {
  uint32_t color = correct
    ? Adafruit_NeoPixel::Color(KNOB_CORRECT_COLOR_R, KNOB_CORRECT_COLOR_G, KNOB_CORRECT_COLOR_B)
    : Adafruit_NeoPixel::Color(KNOB_WRONG_COLOR_R, KNOB_WRONG_COLOR_G, KNOB_WRONG_COLOR_B);

  startLock(KNOB_RESULT_MS, color, correct);
}

void knobReset() {
  quarterSteps = 0;
  rotationUnits = 0;
  count = 0;
  locked = false;
  clearAfterLock = false;
  announce();
}