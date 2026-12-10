---
title: The ULA
description: The one chip a Spectrum keeps its video department in, counting out the frame and holding the border.
order: 19
---

`<colophon-ula>` shows the Ferranti uncommitted logic array. On a 48K it is the whole machine but the processor and the memory. On a +2 it is all of it but those, the paging, the sound chip and the chip that reads the joysticks. It counts out the frame, reads the screen, turns bytes into pixels, raises the interrupt, holds the border colour and drives the sound. So where a CPC's video wants two panels, [the CRTC](../crtc/index.en.md) and [the Gate Array](../gate-array/index.en.md), this machine wants one.

![The ULA headed ULA Ferranti 6C001, on a 48K at its prompt, 120 scanlines into a frame. Frame T-state 26816, Line 120 and Column 0 are written in amber. Border is 7, Frame 150, and EAR and MIC are both off.](ula@2x.png)

```html
<colophon-ula></colophon-ula>
```

It has no attributes of its own.

The heading is `ULA` and the part the model carries:

| `machine`       | Heading                                                                                                                     |
| --------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `spectrum48`    | `ULA Ferranti 6C001`, whose syncs [the emulator draws](../../emulator/spectrum/index.en.md#sync-and-blanking) for every 48K |
| `spectrumplus2` | `ULA Ferranti 7K010`                                                                                                        |

It redraws when [every panel](../panels/index.en.md#what-a-panel-costs) does.

## What it shows

| Shown           | Read                                                                                                           |
| --------------- | -------------------------------------------------------------------------------------------------------------- |
| `Frame T-state` | The chip's own clock: T-states since the interrupt                                                             |
| `Border`        | The three bits of the last write to port `&FE`                                                                 |
| `Line`          | The line the beam is on. Line 0 is the line the interrupt falls on                                             |
| `Column`        | The T-state of that line the beam is on, counted from the start of the line's blanking                         |
| `Frame`         | Frames since reset or since a snapshot was loaded, counted from zero. `FLASH` swaps ink and paper on its bit 4 |
| `EAR`           | Bit 4 of the same write to port `&FE`                                                                          |
| `MIC`           | Bit 3 of the same write                                                                                        |

A line begins at its blanking, and the interrupt falls part way along line 0: 64 T-states in on a 48K, and 68 on a +2. So `Line` and `Column` do not start from the interrupt, and the numbers agree this way:

- **On a 48K,** `Frame T-state` plus 64 is `Line` × 224 plus `Column`. T-state 26816, in the picture above, is Line 120, Column 0.
- **On a +2,** `Frame T-state` plus 68 is `Line` × 228 plus `Column`.
- **The last 64 or 68 T-states of a frame** are already on line 0 of the next.

[The controls' `Frame`](../controls/index.en.md#the-counters-and-the-slider) counts from one, so the two read one apart, save for about a line after each interrupt, where this one has stepped and the controls' has not yet.

The frame T-state is the unit every published timing for this machine is given in.

The chip puts `EAR` and `MIC` out on one pin together. `MIC` is what the machine writes to tape, and that goes nowhere here. What is heard is [as each machine does it](../../emulator/spectrum/plus2.en.md#the-two-sound-outputs):

- **On a 48K** `EAR` is what the speaker follows. `MIC` alone is not heard, but beside `EAR` it lifts the speaker a little.
- **On a +2** the pin reaches the television, where `MIC` alone is heard too.

A value [that has changed](../panels/index.en.md#what-has-changed) is lit. `Frame T-state` and `Column` move with every instruction, so they are lit after each.

## Editing

`Frame T-state` and `Border` are fields a reader can change, on the terms [every panel](../panels/index.en.md#values-a-reader-can-change) sets out. So the beam can be moved to a chosen T-state of the frame, and the border set from the panel.

Writing the frame T-state moves the beam with it. The chip's line and column are worked out from it rather than kept beside it, so they cannot be set to disagree.

## What it does not show

The chip reads the screen ahead of the beam, two characters at a time, and draws from what it read a few T-states later. [What it is fetching is what a floating-bus read observes](../../emulator/spectrum/index.en.md#the-floating-bus). The bytes it has fetched and the ones it is drawing from are held by the chip, and this panel does not show them.
