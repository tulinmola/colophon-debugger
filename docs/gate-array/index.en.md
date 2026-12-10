---
title: The Gate Array
description: The inks, the mode, the ROMs and the interrupt counter — none of which the machine itself can read back.
order: 18
---

`<colophon-gate-array>` shows what the Gate Array is holding. The chip takes commands and answers none of them: a program that wants to know its own palette must remember having written it. So every value this panel shows is one no program can read back from the chip.

![The Gate Array 40010 in Abduction. The pens P0 to P15 hold &1F, &14, &04, &0E, &18, &0C, &0D, &16, &00, &15, &07, &0F, &13, &1A, &0A and &0B, each beside its colour, and the border BDR holds &1F. P1, P2, P4 and P9 are written in white, and the other pens and BDR in amber, set since the machine last moved. PEN is &10, R52 &1C, MODE and ASKED 0, and LOWER, UPPER and INT are off.](gate-array@2x.png)

```html
<colophon-gate-array></colophon-gate-array>
```

It has no attributes of its own.

The panel is headed `Gate Array 40010`. Every value in it is a field or a checkbox a reader can change, on the terms [every panel](../panels/index.en.md#values-a-reader-can-change) sets out. A value [that has changed](../panels/index.en.md#what-has-changed) is lit.

## The inks

Sixteen pens, `P0` to `P15`, and the border, `BDR`, each a hardware colour code with the colour it makes beside it. These are the same codes [a screen](../screen/index.en.md) is given to read a region by. So a palette worth declaring on the page can be read off the machine here first.

`PEN` is the pen the next ink write lands on, and `&10` is the border.

A code typed into an ink lands where an `INKR` write would have left it. Five bits is all a code carries, and the field refuses anything wider.

- **A screen reading through the machine's inks** is repainted with the new code at once.
- **The monitor** shows it only where the beam draws after it, as the machine runs or steps.

![The Ink for pen 1 dialog: the thirty-two hardware colours, &00 to &1F, each a swatch above its code, with the current one, &14 black, framed, and Cancel beneath.](colours@2x.png)

The colour beside a code is the other way to set it. Pressing it opens the thirty-two colours the chip can make, each under the code that names it, with the current one framed. Choosing one writes that code exactly as typing it would.

A few of the thirty-two are almost the same colour. The palette is measured off a real 40010 rather than derived from its logic, and they are distinct codes all the same.

## The mode

`MODE` is the mode the picture is being drawn in. `ASKED` is the mode as last written, which comes into force after the next line sync. That delay is what a mode split is built on. While the two differ, a change is in flight and has not yet been shown.

## The ROMs

`LOWER` and `UPPER` say whether a ROM is paged in over `&0000` to `&3FFF` and over `&C000` to `&FFFF`. They are the answer to the difference [the memory panel](../memory/index.en.md#the-two-spaces) reports between what the processor sees and what the banks hold.

Turning one off here pages that ROM out as a program's own write would. What the processor reads changes under it, and the bytes in the bank stay where they were.

## The interrupts

`R52` counts the line syncs since the last interrupt, and the fifty-second raises one. `INT` is a request made and not yet taken. It is held until the processor acknowledges it, so a machine running with interrupts disabled shows one pending. Whether the processor is listening at all is [the Z80's](../z80/index.en.md) to say.
