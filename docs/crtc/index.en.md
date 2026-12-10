---
title: The CRTC
description: The 6845 counting out the frame — the counters it keeps and the registers that tell it how.
order: 17
---

`<colophon-crtc>` shows the 6845 that decides where the picture is: which of the five it is, the counters it is keeping right now, and the register file that tells it what to count to.

![The CRTC headed CRTC 0 HD6845S/UM6845 in Abduction, after twelve steps by row. C0 &01 and C4 &14 are written in amber. C9 &00, C3l &06 and C3h &08 are in white, and so are the registers, among them R0 &3F, R1 &32, R4 &23, R6 &14, R7 &3F, R9 &01 and R12 &20.](crtc@2x.png)

```html
<colophon-crtc></colophon-crtc>
```

It has no attributes of its own.

## The type

The heading names the chip by its type, numbered as the CRTC Compendium numbers the five, and then by its part:

| Type | Heading                 |
| ---- | ----------------------- |
| 0    | `CRTC 0 HD6845S/UM6845` |
| 1    | `CRTC 1 UM6845R`        |
| 2    | `CRTC 2 MC6845`         |
| 3    | `CRTC 3 Amstrad 40489`  |
| 4    | `CRTC 4 Amstrad 40226`  |

The type is [the machine's own](../cpc.en.md#the-crtc-type), given when it is built. The panel shows the counters that type keeps, and no others.

## The counters

These are the chip's own state as the frame is drawn. They are named as the CRTC Compendium names them, which is what the people who proved this hardware on real machines call them.

| Counter  | Kept by       | Read                                                                                                                                             |
| -------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `C0`     | Every type    | The character the beam is on, counting across the line                                                                                           |
| `C9`     | Every type    | The scanline within the character row, from which RA is made, save on a type 2 in Interlace Video Mode                                           |
| `C4`     | Every type    | The character row, counting down the frame                                                                                                       |
| `C3l`    | Every type    | The characters a line sync has run                                                                                                               |
| `C3h`    | Every type    | The lines a frame sync has run                                                                                                                   |
| `C5`     | Types 1 and 2 | The lines that pad a frame out past its last row, which the other three count on `C9` instead                                                    |
| `C9.IVM` | Type 2        | The count RA is made from in Interlace Video Mode, doubled, with the frame's parity in its low bit, while `C9` goes on counting the row's height |

[How each type counts](../../emulator/cpc/crtc-types.en.md) is set out where the chip is built.

## The registers

| Register | Read                                                            |
| -------- | --------------------------------------------------------------- |
| `R0`     | Horizontal total                                                |
| `R1`     | Horizontal displayed                                            |
| `R2`     | Horizontal sync position                                        |
| `R3`     | Sync widths: horizontal in the low nibble, vertical in the high |
| `R4`     | Vertical total                                                  |
| `R5`     | Vertical total adjust                                           |
| `R6`     | Vertical displayed                                              |
| `R7`     | Vertical sync position                                          |
| `R8`     | Interlace and skew                                              |
| `R9`     | Maximum raster address                                          |
| `R10`    | Cursor start raster                                             |
| `R11`    | Cursor end raster                                               |
| `R12`    | Display start address, high                                     |
| `R13`    | Display start address, low                                      |
| `R14`    | Cursor address, high                                            |
| `R15`    | Cursor address, low                                             |
| `R16`    | Light pen address, high                                         |
| `R17`    | Light pen address, low                                          |

## Reading a split screen

A counter or a register [that has changed](../panels/index.en.md#what-has-changed) is lit. A program makes a split screen by rewriting registers part way down a frame. Step the machine by [scanline or by row](../controls/index.en.md#the-buttons), and each register is lit on the step that rewrites it.

## Editing

The counters and `R0` to `R15` are fields a reader can change, on the terms [every panel](../panels/index.en.md#values-a-reader-can-change) sets out.

- **A register is masked as the chip masks a write.** A value is kept only in the bits that register has on the type the machine was built with, exactly as much as a program's own write would have kept. Types 1 and 2, [having no skew](../../emulator/cpc/crtc-clock.en.md#display-skew), keep only the two interlace bits of `R8`.
- **A value typed here sets the register or the counter and nothing else.** A program's write lands on a character as the chip runs, and there it can start a sync, make a last line or move a counter. A value typed here does none of that.
- **`R16` and `R17` are read and never set.** The light pen address is something the chip records, not something a program sets.

## What the machine does not act on

The panel shows the whole register file of [the type the machine was built with](../cpc.en.md#the-crtc-type). [Type 0 here has parts missing, and the other four are type 0 with exceptions of their own](../../emulator/cpc/crtc-types.en.md).

- **The cursor registers** are stored, and no cursor is drawn.
- **The cursor's skew in `R8`** is stored too on types 0, 3 and 4, the three that keep it, and nothing reads it.
- **The high nibble of `R3`** is kept by types 1 and 2 and never read, [the length of their frame sync being fixed](../../emulator/cpc/crtc-sync.en.md#vsync-length-and-r3h).
- **The light pen** is not implemented at all, so `R16` and `R17` hold what a reset left in them.

A register that a program writes and this machine ignores still shows what was written.
