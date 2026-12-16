#pragma once

#include <Arduino.h>

// Serial link to the Raspberry Pi (must match BAUD in pi/server/main.py)
constexpr unsigned long SERIAL_BAUD = 115200;

// ---- Buttons: each button connects its pin to GND (INPUT_PULLUP) ----
constexpr uint8_t NUM_BUTTONS = 5;
constexpr uint8_t BUTTON_PINS[NUM_BUTTONS] = {2, 3, 4, 5, 6};
constexpr const char* BUTTON_ACTIONS[NUM_BUTTONS] = {"undo", "a1", "a2", "a3", "ok"};
constexpr unsigned long DEBOUNCE_MS = 30;


// ---- Knob (rotary encoder) + LED strip ----
const uint8_t KNOB_CLK_PIN = A4;       // encoder A
const uint8_t KNOB_DT_PIN = A5;        // encoder B
const uint8_t KNOB_SW_PIN = 7;         // encoder push switch (to GND)
const uint8_t KNOB_LED_PIN = 12;       // data wire of the LED strip

constexpr uint8_t KNOB_NUM_LEDS = 15;
constexpr int8_t KNOB_STEPS_PER_CLICK = 4;  
constexpr uint8_t KNOB_BRIGHTNESS = 40;
constexpr uint8_t KNOB_COLOR_R = 5;
constexpr uint8_t KNOB_COLOR_G = 5;
constexpr uint8_t KNOB_COLOR_B = 255;

// Pressing the knob: the lit LEDs turn white while the Pi checks the answer
// (normally a few ms). If no answer comes, the lock ends after KNOB_LOCK_MS so
// the knob can never get stuck. Turning is ignored while locked.
constexpr unsigned long KNOB_LOCK_MS = 1500;
constexpr uint8_t KNOB_LOCK_COLOR_R = 255;
constexpr uint8_t KNOB_LOCK_COLOR_G = 255;
constexpr uint8_t KNOB_LOCK_COLOR_B = 255;

// The Pi's answer ("knob correct" / "knob wrong"): the lit LEDs turn green or
// red for KNOB_RESULT_MS. After a correct answer the strip then goes dark
// (count back to 0). After a wrong one it shows the count again.
constexpr unsigned long KNOB_RESULT_MS = 2500;
constexpr uint8_t KNOB_CORRECT_COLOR_R = 0;
constexpr uint8_t KNOB_CORRECT_COLOR_G = 255;
constexpr uint8_t KNOB_CORRECT_COLOR_B = 0;
constexpr uint8_t KNOB_WRONG_COLOR_R = 255;
constexpr uint8_t KNOB_WRONG_COLOR_G = 0;
constexpr uint8_t KNOB_WRONG_COLOR_B = 0;


// ---- Banana plugs: 4 cables into 4 jacks ----
// Cable pins are the fixed ends of the cables, jack pins are the sockets.
// List both from top to bottom: the first one is number 1.
constexpr uint8_t NUM_PLUGS = 4;
constexpr uint8_t PLUG_CABLE_PINS[NUM_PLUGS] = {A0, A1, A2, A3};
constexpr uint8_t PLUG_JACK_PINS[NUM_PLUGS] = {8, 9, 10, 11};
constexpr unsigned long PLUG_STABLE_MS = 100;  // ignore wiggling plugs
constexpr unsigned int PLUG_SETTLE_US = 50;    // wait before reading jacks