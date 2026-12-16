# Kevin puzzle box: wiring

"In" and "Out" are seen from the Arduino Uno R4.

## Overview

```
Battery
┗━ USB-C ━ Raspberry Pi 5
   ┣━ DSI ribbon ━ 7" screen
   ┣━ USB ━ USB-to-3.5mm adapter ━ speaker
   ┗━ USB ━ Arduino Uno R4 (USB-C)
      ┣━ D2 to D6 ━ 5 buttons
      ┣━ A4, A5, D7 ━ rotary encoder
      ┣━ A0 to A3 ━ 4 banana cables
      ┣━ D8 to D11 ━ 4 banana jacks
      ┗━ D12 ━ LED strip (15 LEDs)
```

## Arduino inputs

### Buttons

Each button has 2 wires: one to its pin, one to GND. No resistors needed.

| Button | Color | From | To (In) | Sends |
|---|---|---|---|---|
| Undo | red | button leg 1 | D2 | `undo` |
| Action 1 | white | button leg 1 | D3 | `a1` |
| Action 2 | white | button leg 1 | D4 | `a2` |
| Action 3 | white | button leg 1 | D5 | `a3` |
| OK | green | button leg 1 | D6 | `ok` |
| All 5 | | button leg 2 | GND | |

### Rotary encoder

| Encoder module pin | Bare encoder pin | To Arduino | Purpose |
|---|---|---|---|
| CLK | A (outer, 3-pin side) | A4 (In) | turning |
| DT | B (outer, 3-pin side) | A5 (In) | turning |
| SW | switch leg 1 (2-pin side) | D7 (In) | press to lock in |
| GND | C (middle) and switch leg 2 | GND | ground |
| + | none | 5V | module power |

### Banana plugs

Number them from top to bottom. The plugs need no 5V and no GND.

| Number | Cable's fixed end (Out) | Jack (In) |
|---|---|---|
| 1 | A0 | D8 |
| 2 | A1 | D9 |
| 3 | A2 | D10 |
| 4 | A3 | D11 |

- The Arduino checks one cable at a time to see which jack it is in.
- Recommended, because children touch the plugs: a 1k ohm resistor in each
  of the 4 cable wires.

## Arduino outputs

### LED strip

| LED strip wire | To Arduino | Purpose |
|---|---|---|
| DIN | D12 (Out) | data |
| 5V | 5V | power |
| GND | GND | ground |

- Connect to the **DIN** end of the strip, not DOUT (follow the arrows).
- Optional protection: a 330 ohm resistor in the DIN wire.

## Shared 5V and GND

The Arduino has only one 5V pin and a few GND pins, so join wires with a
breadboard or lever connectors.

```
Arduino 5V
┣━ LED strip 5V
┗━ Encoder +

Arduino GND
┣━ Buttons (all 5, can be chained)
┣━ Encoder GND
┗━ LED strip GND
```

## Raspberry Pi connections

| From | To | Cable |
|---|---|---|
| Battery (5V) | Pi 5 USB-C power port | USB-C |
| Pi 5 USB-A port | Arduino USB-C port | USB-A to USB-C (power and serial data) |
| Pi 5 DSI connector | Screen DSI connector | DSI ribbon (Pi 5 uses the small 22-pin end) |
| Pi 5 USB port | USB-to-3.5mm audio adapter | plugs in directly |
| Audio adapter jack | Speaker | 3.5mm plug |

- If your screen has a separate power cable: 5V to Pi pin 2 or 4, GND to Pi pin 6.
  Check the screen manual first.
- Use a battery that gives 5V and at least 3A (5A is best for a Pi 5).

## Not wired yet

- Drawer servo: not decided yet.