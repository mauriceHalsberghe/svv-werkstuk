# Button protocol

## Keyboard mapping

| Key | Input action |
|---|---|
| Backspace | `undo` |
| 1 / keypad 1 | `a1` |
| 2 / keypad 2 | `a2` |
| 3 / keypad 3 | `a3` |
| Enter / keypad Enter | `ok` |

## Arduino protocol

The Arduino prints one action on a separate serial line when a button is pressed:

```text
undo
a1
a2
a3
ok
```