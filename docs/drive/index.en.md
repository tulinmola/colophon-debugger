---
title: The drive
description: The mechanism between the controller and the disc — the motor, the head, and the lines a controller reads.
order: 28
---

Between a controller and a disc there is a machine with moving parts, turning at a speed nothing else here keeps. `<colophon-drive>` is that mechanism: whether the motor turns, where the head is, and what the drive is telling the controller about itself.

![Drive A while CAT reads a disc: MOTOR 1, READY 1 and TRK0 1, with WP and 2SIDE at a dot. Cylinder 0, Side 0, Position 5694/6250 and Turns 5. MOTOR, READY, Position and Turns are written in amber.](drive@2x.png)

```html
<colophon-drive unit="0"></colophon-drive>
```

| Attribute | Default | Read                                                                                                                                                  |
| --------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `unit`    | `0`     | The controller's unit the drive is connected to: `0` for drive A, the machine's own one-headed drive, or `1` for drive B, a second, two-headed drive. |

The heading names the drive by its letter.

## The lines

Each line reads `1` where it is set and `.` where it is clear.

| Line    | Read                                                                                                                                                                                                                        |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `MOTOR` | Motor on. It is switched by the disc interface's motor latch, not by the controller, and it turns both drives at once.                                                                                                      |
| `READY` | A disc in the drive, the motor on, and the third index pulse since either.                                                                                                                                                  |
| `TRK0`  | The head is over cylinder zero.                                                                                                                                                                                             |
| `WP`    | The tab on the disc in the drive. An empty drive reads `1`, as a 3" drive with no disc in does.                                                                                                                             |
| `2SIDE` | Whether the drive has a second head at all. Drive A never does. A CPC's drive cable carries no such line, so [a program learns it only by asking for the second side](../../emulator/cpc/discs.en.md#connectors-and-units). |

The drive answers `READY`, `TRK0`, `WP` and `2SIDE` rather than storing them: each is worked out afresh from the state of the mechanism, so none of them can disagree with the rest.

`READY` waits for the disc to turn. It rises at the third index pulse after the motor starts or a disc goes in, which is [the two revolutions Amstrad's service manual gives the 6128's drive](../../emulator/cpc/discs.en.md#ready). It falls the moment the motor stops. A program that asks for a sector the instant it starts the motor finds the drive not ready.

## Where the head is

| Reading    | Read                                                                                                        |
| ---------- | ----------------------------------------------------------------------------------------------------------- |
| `Cylinder` | The cylinder the head is over.                                                                              |
| `Side`     | Side select, as the controller drives it. A one-headed drive ignores the line, so drive A always reads `0`. |
| `Position` | The byte under the head, counted from the index, against the length of the track it is turning over.        |
| `Turns`    | Index pulses since the disc went in.                                                                        |

`Position` moves one byte every 32µs while the motor is on. That is 6250 bytes in the 200ms a revolution takes at 300 rpm. It is why a sector is found when its identity comes round, and not before.

- **An empty drive** has no track under its head, and `Position` shows a dash.
- **A head past the disc's last cylinder** has an unformatted track under it. That track still turns, at a full revolution's length, because that is what a head finds there.
- **A stopped machine with the motor on** still shows `Turns` where the last frame left it.

A line or a reading [that has changed](../panels/index.en.md#what-has-changed) is lit. `Position` is lit whenever another byte has come under the head.

## Moving the head

`Cylinder` and `Side` are where the head is, and both take a value, as [a value a reader can change](../panels/index.en.md#values-a-reader-can-change) does. Put the head over a cylinder without asking a program to seek there, to look at a track that nothing has read yet.

- **A cylinder past the last one an image can describe** is brought back to that last one, because a head steps no further.
- **`Side` on a one-headed drive** takes the value and ignores it, exactly as SIDE SELECT does.

None of the rest can be written:

- **`Position` and `Turns`** are counters.
- **`MOTOR`** is switched by the disc interface's motor latch, which a program writes.
- **`READY`, `TRK0`, `WP` and `2SIDE`** are worked out by the drive.

## What it does not show

`INDEX` is a line too. It is true for one microsecond in every 200,000, while the index passes the head. A panel drawn once a frame would show it false every time it was looked at, so `Position` reading zero is what says the index is under the head.
