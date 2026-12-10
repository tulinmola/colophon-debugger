---
title: The memory overview
description: The whole of the memory at once, a byte to a pixel or to the machine's own pixels, and what the processor has just written, read and executed in it.
order: 23
---

`<colophon-memory-overview>` draws memory whole. A byte is a pixel and 256 bytes are a row, so the processor's 64K make a square 256 bytes on a side. Over them lies what the processor has just written, read and executed. It is where a reader looks before knowing where to look. Code, tables, the screen and empty memory each have a texture of their own, and the parts a program is working on run hot.

![The memory overview of Abduction after one frame, the processor's 64K in grey with &0000 to &F000 down the side and the Write, Read and Execute switches all on. Violet executions are scattered from &0000 to &3FFF, teal reads lie in rows around &4000, &5000 and &9000, and orange writes stripe &C000 to &FFFF. The program counter is ringed in white near &0600, and the stack pointer ringed dim in the last row before &C000.](memory-overview@2x.png)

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

| Attribute | Default                        | Read                                                                                                                                                                                                          |
| --------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `space`   | `cpu`                          | Which memory the addresses count in, `cpu` or `ram`, as [the memory](../memory/index.en.md#the-two-spaces) tells them apart.                                                                                  |
| `base`    | `&0000`                        | The first byte drawn.                                                                                                                                                                                         |
| `end`     | the space's last byte          | The last byte drawn.                                                                                                                                                                                          |
| `width`   | `256`                          | Bytes a row.                                                                                                                                                                                                  |
| `height`  | as many rows as the bytes take | Rows a strip: the rows past it begin a strip of their own beside the first.                                                                                                                                   |
| `pixels`  | absent                         | Draws each byte as [the machine's pixels](#values-and-pixels) rather than as its value.                                                                                                                       |
| `mode`    | `1`                            | On a CPC, how a byte becomes pixels: `0` for two of sixteen colours, `1` for four of four, `2` for eight of two.                                                                                              |
| `palette` | the machine's own              | Colour codes separated by spaces, in the hardware's own numbering. On a CPC, one for each pen; undeclared, the Gate Array's inks at each drawing. On a Spectrum, paper then ink; undeclared, white and black. |
| `heat`    | `write read execute`           | Which of the processor's accesses are shown as [heat](#the-heat), separated by spaces. Empty shows none.                                                                                                      |
| `label`   | `Memory overview`              | The panel's heading.                                                                                                                                                                                          |
| `zoom`    | `1`                            | Scales the picture on the page, as [every zoom](../panels/index.en.md#zoom) does.                                                                                                                             |

An address and a colour code are hexadecimal and a count is decimal, as on [every panel](../panels/index.en.md#values-a-reader-can-change).

## The options

Each option sets the attribute of the same name, as on [every panel](../panels/index.en.md#the-heading-and-its-options). The palette is declared on the page.

| Option                              | What it does                                                                                          |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `Label`                             | Sets `label`. The panel is built again under the new heading                                          |
| `Space`                             | Sets `space`, and the panel is built again                                                            |
| `Base`, `End`, `Width` and `Height` | Set the range, and the panel is built again                                                           |
| `Pixels`                            | Checked while bytes are drawn as the machine's pixels. It sets `pixels`, and the panel is built again |
| `Mode`                              | Offered on a CPC drawn in pixels. It sets `mode`, and the panel is built again                        |
| `Zoom`                              | Sets `zoom`, which is [followed in place](../panels/index.en.md#zoom)                                 |

The `Write`, `Read` and `Execute` checkboxes in the heading set `heat`, which is followed in place.

## Reading the picture

The bytes run from `base` to `end` in rows of `width`. With the defaults, a byte's address can be read off the picture: `&C1F0` is in row `&C1`, column `&F0`.

Every sixteenth row is labelled down the side with its first address, in dim, as the memory panel's addresses are. A picture cut into strips is labelled above each strip instead, as many as there is room for.

`height` cuts the rows into strips set side by side, which lines up things of one size:

- **Sprites four bytes wide and sixteen lines tall,** stored one after another, line up at `width="4"` and `height="16"`.
- **The same sprites stored a column at a time,** as a routine plotting them sometimes wants, read at `width="1"` and the same height.
- **A font of eight-line characters** reads at `width="1"` and any height that is a multiple of eight.

## Values and pixels

A byte is drawn as its value in grey, from black for zero to white for `&FF`. While any heat is shown the grey is dimmed, so the heat reads over it. Code, data, text and empty memory each read differently in grey. The heat's colours and a breakpoint's red are the only colours on the picture.

With `pixels`, a byte is drawn as the machine's video hardware would draw it:

| Machine  | A byte is drawn as                                        | In the colours of                                              |
| -------- | --------------------------------------------------------- | -------------------------------------------------------------- |
| CPC      | Two, four or eight pixels, by `mode`                      | The Gate Array's inks at each drawing, or a declared `palette` |
| Spectrum | Its eight bits, a set bit in ink and a clear one in paper | Black ink on white paper, or a declared `palette`              |

A declared palette shows a program's own colours while the inks hold another section's. On a CPC this is the reading [the CPC's screen](../screen/index.en.md) makes of a byte. Each machine's pixels keep their own proportions, so a CPC's are as tall as they are on its monitor: twice their width in Mode 2.

## The heat

The heat is taken from the bus, as the screen's [heat view](../screen/index.en.md#the-heat-view) is. [The tick already returns every store](../../emulator/observation.en.md#the-bus-is-already-the-tap), and the host stamps each byte with the tick it was last written, read and executed on.

- **A read is a read of data.** The bytes of an instruction are not reads, as they are not for [a read breakpoint](../breakpoints/index.en.md).
- **An execution** heats an instruction's first byte.
- **A byte rewritten with the value it already held** is hot like any other, since the heat is taken from the bus and not from a comparison of values.
- **An edit** is not the program at work, so it never heats a byte.

| Access  | Colour |
| ------- | ------ |
| Write   | Orange |
| Read    | Teal   |
| Execute | Violet |

A byte shows one colour: an execution over a write, and a write over a read. The line [under the pointer](#under-the-pointer) gives all three. The checkboxes in the heading show and hide each kind, and are the legend as well.

What the machine did since it last moved is at full heat. Whatever else it did in the last sixteen frames fades from half heat to nothing. Ages are counted in the machine's own ticks:

- **A stopped machine** fades nothing.
- **A step** shows at full heat exactly what it wrote, read and executed, over the fading heat of the frames before it.
- **A running machine** heats each frame's accesses over the ones before.

Heat is forgotten once it is between 2³⁰ and 2³¹ ticks old, four and a half to ten minutes of the machine's time. The byte then reads as never touched.

Writes are kept against the byte they landed on, and reads and executions against the address the processor used. So `CPU` finds each write in the bank answering at its address now. `RAM` finds each read and execution wherever the processor reads that bank from now. A ROM paged in over a bank answers the processor's reads in its place, so the bank under it shows only its writes. So does a bank the processor is not reading at all.

## The rings and outlines

- **The program counter's byte** is ringed in white.
- **The stack pointer's byte** is ringed dim.
- **An armed [breakpoint](../breakpoints/index.en.md)** is outlined in red across the bytes it covers.

In `RAM`, each ring is drawn on the byte the processor would fetch or store now. An instruction a ROM answers has no bank to ring.

## Under the pointer

The lines under the picture name the byte the pointer rests on:

- its address and its value;
- in `CPU`, the name it falls under, and how far past that name it is;
- how long ago it was written, read and executed, in ticks within a frame and in frames beyond one, or `never written`, `never read` and `never executed`.

While [the record](../record.en.md#where-a-byte-came-from) still holds a write, its line names the instruction that made it, by address and by name.

## What can be done with a byte

The right button on a byte offers:

| Action                                                                                           | Offered                                                 |
| ------------------------------------------------------------------------------------------------ | ------------------------------------------------------- |
| `Add breakpoint…`                                                                                | In `CPU`, on the byte's address                         |
| `Show in` each [memory panel](../memory/index.en.md#moving) in the same machine, under its label | In either space, counted in the overview's own space    |
| `Rewind to the write`, which rewinds the machine to the instruction that wrote the byte          | In either space, while the record still holds the store |

In `CPU`, a byte finds its store in the bank answering at its address now, as [step out](../disassembly/index.en.md#stepping) finds a stack word's.
