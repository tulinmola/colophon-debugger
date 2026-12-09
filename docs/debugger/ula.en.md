---
title: The ULA
description: The one chip a Spectrum keeps its video department in, counting out the frame and holding the border.
order: 9
---

`<colophon-ula>` shows the Ferranti uncommitted logic array, which on a 48K is the whole board but the processor and the memory, and on a +2 all of it but those, the paging, the sound chip and the chip that reads the joysticks. It counts out the frame, reads the screen, turns bytes into pixels, raises the interrupt, holds the border colour and drives the sound — so where a CPC's video wants [two panels](crtc.en.md), this machine wants one.

```html
<colophon-ula></colophon-ula>
```

It bears the heading `ULA` and the part the model carries — `Ferranti 6C001` on a 48K, whose syncs [the emulator draws](../../emulator/spectrum/index.en.md#sync-and-blanking) for every 48K, and `Ferranti 7K010` on a +2 — and redraws whenever the machine says something changed.

## What it shows

`Frame T-state` is the chip's own clock: T-states since the interrupt, which is the unit every published timing for this machine is given in, and the reason a Spectrum program's speed is a property of where in the frame it began. `Border` is the three bits of the last write to port `&FE`.

Both are editable, so a frame can be stood at a chosen T-state and a border set from the panel. Writing the frame T-state moves the beam with it: the chip's line and column are worked out from it rather than kept beside it, so they cannot be set to disagree.

`Line` and `Column` are where the beam stands, `Frame` is frames since reset — `FLASH` swaps ink and paper on its bit 4 — and `EAR` and `MIC` are bits 4 and 3 of that same port write, which the chip puts out on one pin together. `MIC` is what the machine writes to tape, and that goes nowhere here. On a 48K `EAR` is what the speaker follows, and `MIC` alone is not heard, but beside `EAR` it lifts the speaker a little; on a +2 the pin reaches the television, where `MIC` alone is heard too — [as each board does](../../emulator/spectrum/plus2.en.md#the-two-sound-outputs).

A value [that has changed](index.en.md#what-has-changed) is lit. `Frame T-state` and `Column` move with every instruction, so they are lit after each.

## What it does not show

The chip reads the screen ahead of the beam, two characters at a time, and draws from what it read a few T-states later; [what it is fetching is what a floating-bus read observes](../../emulator/spectrum/index.en.md#the-floating-bus). The bytes it has fetched and the ones it is drawing from are held by the chip, and this panel does not show them.
