---
title: The keyboard
description: The matrix as the machine reads it, a line to a row and a bit to a column, each switch the reader's to hold.
order: 25
---

`<colophon-keyboard>` shows the key matrix, whichever machine's it is. A CPC's is ten lines of eight, read the long way round: the processor asks the 8255, which asks the sound chip, which reads the grid. A Spectrum's is eight half-rows of five, hanging off the upper address lines with nothing in between. A key pressed at the debugger, a gamepad's direction, a thumb on [the joystick](../joystick/index.en.md) and a switch closed here all arrive in the same grid, and this panel shows what arrived.

![The keyboard panel of a CPC, a grid of lines 0 to 9 by bits 0 to 7, each switch showing its key's legend, from ↑ at line 0 bit 0 to DEL at line 9 bit 7. (FIRE 2), at line 9 bit 4, is held and drawn dark on blue. Every other switch is dim.](keyboard@2x.png)

```html
<colophon-keyboard></colophon-keyboard>
```

It has no attributes of its own.

## The grid

Each line is drawn as a row and each bit as a column, so a switch's key number is its line times eight plus its bit. On a CPC that is the number `INKEY` and `KEY DEF` take. Each switch carries its number on its title, with what the key is: `Key 76: Joystick 0 fire 2, the main button`.

A closed switch is drawn dark on blue. The rest are dim.

Each switch carries the legend of the key that closes it, and the legends are the machine's, not the panel's. The panel draws as many lines as the machine wires, and asks the machine what is printed on each key. A position the machine leaves unwired keeps its column and holds no switch, because the matrix is eight bits wide whether or not a machine uses them all. A Spectrum wires five bits of every eight, and the other three always read as released.

On a CPC, two lines are joysticks as well, as [the CPC](../cpc.en.md#the-joysticks) sets out:

- **Line 9 is joystick 0.** Its switches carry the manual's names in brackets, `(UP)` to `(SPARE)`, with `DEL` on its last bit.
- **Line 6 carries 6, 5, R, T, G, F and B,** which are joystick 1 on that machine. Each one's title says which of joystick 1's switches it is as well.

## Holding a switch

A switch is a checkbox. Checking one closes it in the matrix exactly as a finger would, until it is unchecked.

- **A running machine** sees the switch on its next scan.
- **A stopped machine** can be stepped with a direction or a button held. This is how a program's reading of the joystick is walked through one instruction at a time.
- **A switch closed here is the reader's.** Focus leaving the debugger releases the keys typed at it, and leaves this switch closed, as [the keyboard rules](../machine/index.en.md#the-keyboard) set out.

The switches are [values a reader can change](../panels/index.en.md#values-a-reader-can-change), and Escape puts them back to what the machine holds.

## What it shows and does not

The panel reads the grid and nothing before it. Keyboard clash, where three closed switches at the corners of a rectangle make the fourth read as closed, is [not modelled](../../emulator/limits/index.en.md#the-parts-every-machine-shares). So no switch shows closed unless something closed it.

What the panel shows is what [the record](../record.en.md) holds. After a rewind, the grid is the grid of that moment, keys and joysticks alike.
