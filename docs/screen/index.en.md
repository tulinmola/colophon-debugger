---
title: The CPC's screen
description: Any region of memory read as though it were a screen, and the reason that reading can be wrong.
order: 11
---

`<colophon-cpc-screen>` reads a region of a CPC's memory as though it were a screen, in the arrangement the machine's own video hardware reads one. Nothing about it needs to match what the machine is displaying, and that is the point. A region gives up its shape the moment it is read with the geometry it was written in. So it can be a second screen built while the first is shown, a status panel kept apart from the play area, or a screen scrolled past what the monitor shows. Bytes kept in a flat run instead, as a sprite sheet or a font table is, are read by [the memory overview](../memory-overview/index.en.md#values-and-pixels), which draws any range as the machine's pixels.

![A screen headed Game screen, reading &C000 102 bytes across and 160 lines down in mode 0, stopped 170 scanlines into a frame with the beam and heat views. The sky and hills the beam has passed are in colour, and the rows at the top and the foot are grey. The picture breaks a little before halfway across, its left part a row lower than its right. Orange heat lies over a column of scenery and over the boy.](screen@2x.png)

```html
<colophon-cpc-screen
  label="Game screen"
  view="beam heat"
  base="&C000"
  width="102"
  height="160"
  mode="0"
  palette="&1F &14 &04 &0E &18 &0C &0D &16 &00 &15 &07 &0F &13 &1A &0A &0B"
></colophon-cpc-screen>
```

| Attribute | Default                                  | Read                                                                                                                                                 |
| --------- | ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `base`    | `&C000`                                  | The display start the first byte is read from                                                                                                        |
| `width`   | `80`                                     | Bytes across                                                                                                                                         |
| `height`  | `200`                                    | Scanlines down                                                                                                                                       |
| `rasters` | `8`                                      | Lines in a character row                                                                                                                             |
| `mode`    | `1`                                      | How a byte becomes pixels: `0` for two pixels of sixteen colours, `1` for four of four, `2` for eight of two                                         |
| `palette` | the machine's inks                       | Sixteen colour codes separated by spaces, one for each pen, in the hardware's own numbering                                                          |
| `label`   | `Screen` and the base, as `Screen &C000` | The panel's heading                                                                                                                                  |
| `zoom`    | `1`                                      | Scales the picture on the page, as [every zoom](../panels/index.en.md#zoom) does. It does not change a recording                                     |
| `view`    | —                                        | Ways of showing the region, separated by spaces: `beam` divides the picture at the electron beam, and `heat` shows what was written and how recently |

An address and a colour code are hexadecimal and a count is decimal, as on [every panel](../panels/index.en.md#values-a-reader-can-change).

## The options

Each option but `Record` sets an attribute above, as on [every panel](../panels/index.en.md#the-heading-and-its-options).

| Option                                              | What it does                                                               |
| --------------------------------------------------- | -------------------------------------------------------------------------- |
| `Label`                                             | Sets `label`. The panel is built again under the new heading               |
| `Zoom`                                              | Sets `zoom`, which is [followed in place](../panels/index.en.md#zoom)      |
| `View`: `Beam` and `Heat`                           | Sets `view`, followed in place: a layer is laid on or taken away           |
| `Mode`                                              | Sets `mode`, and the panel is built again                                  |
| `Geometry`: `Base`, `Width`, `Height` and `Rasters` | Sets `base`, `width`, `height` and `rasters`, and the panel is built again |
| `Record`                                            | Starts and stops [a recording](#recording)                                 |

The `View` checkboxes show the views however they were set, from the menu or on the element. The palette is not in the options: it is declared on the page.

## The palette

Without a palette, the pens are read through the Gate Array's inks at each drawing, so the picture fades when a program fades its inks. A declared palette keeps the program's own colours through a fade. It also keeps them while the machine is stopped with the inks of another part of the screen.

## Recording

The screen records its picture as [every recording](../panels/index.en.md#recording) does.

- **A recording has one pixel for every two samples across and every line down.**
- **The views are part of the picture,** so the beam's division and the heat appear in the recording as they do on the page. A heat view switched on or off while a recording runs joins it or leaves it when the machine next moves.

## What it reads and what it assumes

It reads the RAM banks directly, not the processor's view of them. So a ROM paged in over the address makes no difference to what is shown.

The panel asks the machine's video hardware for the addresses, and reads memory as the beam would:

- **`base` is a display start.**
- **The lines of a character row are scattered** into blocks two kilobytes apart.
- **A row's bytes wrap inside their block** rather than running on into the next one.

`width` and `height` are counted in bytes and scanlines whatever they make. So a screen the 6845 could not ask for, such as an odd number of bytes across or a character row cut short, is drawn anyway.

The addresses are, on this machine, [the machine's own wiring](../../emulator/core.en.md#reading-and-writing-a-machine):

| The 6845's lines                      | Land on     |
| ------------------------------------- | ----------- |
| MA9 to MA0, the low ten address lines | A10 to A1   |
| RA2 to RA0, the raster line           | A13 to A11  |
| MA13 and MA12, the top two            | A15 and A14 |
| MA11 and MA10                         | Nothing     |

Three raster lines reach the bus, and two of the 6845's own address lines reach nothing. So a base carries a page and an offset into a two-kilobyte block, and nothing between them.

The video hardware reads only [the base 64K](../../emulator/cpc/index.en.md#banking), banks 0 to 3, whatever the processor has paged in. So this panel stops at `&FFFF`. A 6128's other banks are read by [the memory overview](../memory-overview/index.en.md) in `RAM`.

The geometry comes from the attributes, not from the 6845's registers. So the panel is right while its attributes match the geometry the 6845 is keeping. When a program sets the 6845 otherwise, the picture is wrong, and nothing on the panel says so.

[The monitor](../monitor/index.en.md) shows what the 6845 fetched, and this panel shows what its attributes describe.

## The beam view

`view="beam"` divides the picture at the electron beam. It is in colour where the beam has already passed this frame, and in greyscale where the beam has not yet reached.

Both halves read memory as it is now. The grey is the same bytes shown by their brightness alone, not a saved copy of the frame before.

- **A write landing ahead of the beam** appears in grey, and turns to colour the moment the beam reaches it.
- **A write landing behind the beam** appears in colour, and the monitor does not show it until the next frame.

This view shows that race. [The controls](../controls/index.en.md) step by scanline and by row, so the boundary can be moved down the picture a line or a row at a time.

The division is made of addresses, not of geometry. The panel works out from the 6845's registers and counters every address it has displayed this frame. A byte is behind the beam when its address is one of them. So the boundary follows a hardware scroll exactly as the picture does. A region that overlaps the screen shows the beam crossing it.

- **A region the sweep never reaches** is shown whole and in colour, since it is neither behind the beam nor ahead of it. So is a screen the 6845 has stopped displaying.
- **A running machine is shown in colour.** The division would move fifty times a second, so it appears only while the machine is stopped.
- **Once the beam reaches the frame sync, everything is grey.** The new frame has not begun, and the first step into it brings colour back at the top.

## The heat view

`view="heat"` lays a transparent picture over the first, and shows on it every byte the program wrote. The heat keeps [the memory overview's rules](../memory-overview/index.en.md#the-heat), so a byte hot in one is hot in the other. It differs in two ways:

- **Only writes are shown,** in the overview's orange. Reads and executions are shown by the memory overview alone.
- **The heat is a tint laid over the picture,** deeper the hotter the byte. The Gate Array's own orange is close to it, so heat over orange in the picture is hard to see.

The views compose. `view="beam heat"` shows fresh writes over the beam's division, and heat in the grey is a write the monitor has not yet shown.

## What can be done with a pixel

The right button on the picture finds the byte the panel read to draw the pixel under it. [The list of actions](../panels/index.en.md#the-right-button) offers:

- `Add breakpoint…`, at that byte;
- `Show in`, for each [memory panel](../memory/index.en.md#moving) in the same machine, under its label;
- `Rewind to the write`, where [the record](../record.en.md#where-a-byte-came-from) still holds the store. It rewinds the machine to the instruction that wrote the byte.

The address is the video hardware's own, so a memory panel is sent to `RAM` and not to `CPU`. The panel reads the banks the way the hardware does, and that is the space its answer is counted in.

A breakpoint is set in the processor's space instead. The two are the same number whenever the bank the screen is reading is the one the processor sees at that address. That is the ordinary arrangement, and the only one a 464 has. Where a program has paged another bank in at that address, they differ, and the breakpoint watches the processor's address.
