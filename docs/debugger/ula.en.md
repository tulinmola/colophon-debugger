---
title: The ULA
description: The one chip a Spectrum keeps its video department in, counting out the frame and holding the border.
order: 9
---

`<colophon-ula>` shows the Ferranti uncommitted logic array, which on a Spectrum is the whole board but the processor and the memory. It counts out the frame, reads the screen, turns bytes into pixels, raises the interrupt, holds the border colour and drives the speaker — so where a CPC's video wants [two panels](crtc.en.md), this machine wants one.

```html
<colophon-ula></colophon-ula>
```

It bears the heading `ULA Ferranti 5C102E` and redraws whenever the machine says something changed.

## What it shows

`Frame T-state` is the chip's own clock: T-states since the interrupt, which is the unit every published timing for this machine is given in, and the reason a Spectrum program's speed is a property of where in the frame it began. `Border` is the three bits of the last write to port `&FE`.

Both are editable, so a frame can be stood at a chosen T-state and a border set from the panel. Writing the frame T-state moves the beam with it: the chip's line and column are worked out from it rather than kept beside it, so they cannot be set to disagree.

`Line` and `Column` are where the beam stands, `Frame` is frames since reset — `FLASH` swaps ink and paper on its bit 4 — and `EAR` and `MIC` are the two bits of that same port write that reach the sockets. `EAR` is what the speaker follows. `MIC` alone is not heard, but beside `EAR` it lifts the speaker a little, [as the board does](../../emulator/machine.en.md#the-zx-spectrum); it is also what the machine writes to tape, and that goes nowhere here.

## What it does not show

The chip reads the screen ahead of the beam, two characters at a time, and draws from what it read a few T-states later; [what it is fetching is what a floating-bus read observes](../../emulator/machine.en.md#the-zx-spectrum). The bytes it has fetched and the ones it is drawing from are held by the chip, and this panel does not show them.
