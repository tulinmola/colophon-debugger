---
title: The memory overview
description: The whole of the memory at once, a byte to a pixel or to the machine's own pixels, and what the processor has just written, read and executed in it.
order: 15
---

`<colophon-memory-overview>` draws memory whole. A byte is a pixel and two hundred and fifty-six bytes are a row, so the processor's sixty-four kilobytes stand as a square two hundred and fifty-six bytes on a side, and over them lies what the processor has just written, read and executed. It is where a reader looks before knowing where to look: code, tables, the screen and empty memory each have a texture of their own, and a program at work lights the parts it is working on.

```html
<colophon-memory-overview></colophon-memory-overview>
<colophon-memory-overview
  label="Sprites"
  space="ram"
  base="&4000"
  end="&47FF"
  width="4"
  height="16"
  pixels
  mode="0"
></colophon-memory-overview>
```

| Attribute | Default                        | Read                                                                                                                                                                                                                |
| --------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `space`   | `cpu`                          | Which memory the addresses count in, `cpu` or `ram`, as [the memory](memory.en.md#the-two-spaces) tells them apart.                                                                                                 |
| `base`    | `&0000`                        | The first byte drawn.                                                                                                                                                                                               |
| `end`     | the space's last byte          | The last byte drawn.                                                                                                                                                                                                |
| `width`   | `256`                          | Bytes a row.                                                                                                                                                                                                        |
| `height`  | as many rows as the bytes take | Rows a strip: the rows past it begin a strip of their own beside the first.                                                                                                                                         |
| `pixels`  | absent                         | Draws each byte as [the machine's pixels](#values-and-pixels) rather than as its value.                                                                                                                             |
| `mode`    | `1`                            | On a CPC, how a byte becomes pixels: `0` for two of sixteen colours, `1` for four of four, `2` for eight of two.                                                                                                    |
| `palette` | the machine's own              | Colour codes separated by spaces, in the hardware's own numbering: on a CPC one for each pen, the Gate Array's inks at each drawing unless declared; on a Spectrum paper then ink, white and black unless declared. |
| `heat`    | `write read execute`           | Which of the processor's accesses are marked, separated by spaces. Empty marks none.                                                                                                                                |
| `label`   | `Memory overview`              | The panel's heading.                                                                                                                                                                                                |
| `zoom`    | `1`                            | Scales the picture on the page.                                                                                                                                                                                     |

An address and a colour code are read as hexadecimal, with or without the `&` that announces it; a count is read as a decimal number. The picture is drawn again whenever the machine reports that its state has moved, which is once a frame while it runs and after every step and every edit while it is stopped.

## Reading the picture

The bytes run from `base` to `end` in rows of `width`, so at the default width a byte's address can be read off the picture: `&C1F0` stands in row `&C1`, column `&F0`. Every sixteenth row is labelled down the side with its first address, written dim, as the memory's addresses are; cut into strips, each strip is labelled above with its first instead, as many as there is room for.

A `height` cuts the rows into strips set side by side, and that is what makes things of one size line up. Sprites four bytes wide and sixteen lines tall, stored one after another, stand in a line at `width="4"` and `height="16"`; stored a column at a time, as a routine plotting them sometimes wants, they read at `width="1"` and the same height. A font of eight-line characters reads at a width of one and any height that is a multiple of eight.

## Values and pixels

A byte is drawn as its value in grey, from black for zero to white for `&FF`, dimmed while any heat is shown so that the heat reads over it. Code, data, text and empty memory each read differently in it, and the heat's colours and a breakpoint's red are the only colours on the picture.

With `pixels`, a byte is drawn as the machine's video hardware would draw it. On a CPC that is two, four or eight pixels by the mode, through the Gate Array's inks as they stand, or through a declared palette when a program's own colours are wanted while the inks hold another section's — the same reading [the CPC's screen](screen.en.md) makes of a byte. On a Spectrum it is the byte's eight bits, a set bit in ink and a clear one in paper. Each machine's pixels keep their own proportions, so a CPC's are as tall as they are on its monitor, twice their width in Mode 2.

## The heat

The marks are [the bus's own record](../../emulator/observation.en.md#the-bus-is-already-the-tap), as the screen's [heat view](screen.en.md#the-heat-view) is: the host stamps each byte with the tick it was last written, read and executed on. A read is a read of data — the bytes of an instruction are not reads, as they are not for [a read breakpoint](breakpoints.en.md) — and an execution is marked on an instruction's first byte. An edit is not the program at work, so it never marks.

A write is orange, the screen's heat colour; a read is teal; an execution is violet. A byte shows one of them, an execution over a write and a write over a read, and the line [under the pointer](#under-the-pointer) gives all three. The switches in the heading show and hide each kind, and are the legend as well.

What the machine did since it last moved is at full heat, and whatever else it did in the last sixteen frames fades from half to nothing. Ages are the machine's own ticks, so a stopped machine fades nothing, a step lights exactly what that step wrote, read and executed over the frame it was taken in, and a machine running lights each frame over the ones before. A mark is forgotten once it is between 2³⁰ and 2³¹ ticks old, four and a half to ten minutes of the machine's time, and the byte then reads as never touched.

Writes are kept against the byte they landed on, and reads and executions against the address the processor used. So the processor's space finds each write in the bank answering at its address now, and the banks find each read and execution wherever the processor reads that bank from now. A ROM paged in over a bank answers the processor's reads in its place, so the bank under it shows its writes and nothing else, and so does a bank the processor is not reading at all.

## The marks

The byte under the program counter is ringed in white, where the machine is standing; the stack pointer's is ringed dim. Reading the banks, each is found where the processor would fetch or store it now, and an instruction a ROM answers has no bank to ring. A [breakpoint](breakpoints.en.md) is outlined in red across the bytes it covers, in the one colour that is the reader's.

## Under the pointer

The line under the picture names the byte the pointer rests on: its address, its value, the name it stands at when the overview reads the processor's space, and how long ago it was written, read and executed — in ticks within a frame, in frames beyond one. A write [the record](record.en.md#where-a-byte-came-from) still holds names the instruction that made it, by address and by name.

## What can be done with a byte

The right button on a byte offers what may be done with it. In `CPU` that is a breakpoint on its address. In either space it is to show it in each [memory panel](memory.en.md#moving) in the same machine, under its label, counted in the overview's own space; and where the record still holds the store, to stand the machine on the instruction that wrote it. A byte of the processor's space finds that store in the bank answering at its address now, as [step out](disassembly.en.md#stepping) finds a stack word's.

## The options

The three dots at the heading's right hold the label, the space, the range — `Base`, `End`, `Width` and `Height` — `Pixels`, which is checked when bytes are drawn as the machine's pixels, the mode on a CPC drawn in pixels, and the zoom. Every one of them is the attribute above under another name. The zoom the panel follows where it stands, and the menu stays open while it is turned; the space, the range, `Pixels` and the mode read memory differently, so the panel is built again around them and the menu closes as it goes. A label is a new heading, and the panel is built again under it in the same way. The palette is declared on the page.
