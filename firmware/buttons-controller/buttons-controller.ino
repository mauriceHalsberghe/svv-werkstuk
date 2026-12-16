const int NUM_BUTTONS = 5;
const int pins[NUM_BUTTONS] = {2, 3, 4, 5, 6};
const char* actions[NUM_BUTTONS] = {"undo", "a1", "a2", "a3", "ok"};
bool lastState[NUM_BUTTONS];
unsigned long lastChange[NUM_BUTTONS];
const unsigned long DEBOUNCE_MS = 30;

void setup() {
  Serial.begin(115200);
  for (int i = 0; i < NUM_BUTTONS; i++) {
    pinMode(pins[i], INPUT_PULLUP);
    lastState[i] = HIGH;
  }
}

void loop() {
  for (int i = 0; i < NUM_BUTTONS; i++) {
    bool state = digitalRead(pins[i]);
    if (state != lastState[i] && millis() - lastChange[i] > DEBOUNCE_MS) {
      lastChange[i] = millis();
      lastState[i] = state;
      if (state == LOW) {
        Serial.println(actions[i]);
      }
    }
  }
}