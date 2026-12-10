---
title: The memory
description: The bytes themselves, read either as the processor sees them or as the machine's own memory holds them, in rows as wide as a reader asks.
order: 22
---

`<colophon-memory>` shows the bytes: rows of them, each with its address and the text it would make if it were text. A page may hold several, each cut to the shape of what it watches — a table, a stack, a screen's line of bytes — and each named for it.

![A memory panel labelled Entities, reading CPU at &2C15: eight rows of sixteen bytes from &2C15 to &2C94, with their text beside them. Eight bytes are amber: B0 at &2C18, 04, 11 and AF at &2C27 to &2C29, B1 at &2C2B, AD at &2C31, 0F at &2C34 and 01 at &2C3E. Every zero is dim.](memory@2x.png)

```html
<colophon-memory></colophon-memory>
<colophon-memory
  label="Game screen"
  space="ram"
  base="&C000"
  lines="8"
  width="80"
></colophon-memory>
```

| Attribute  | Default  | Read                                                                                                         |
| ---------- | -------- | ------------------------------------------------------------------------------------------------------------ |
| `base`     | `&0000`  | Where the dump begins: an address such as `&C000`, or a name from [the symbol file](../symbols/index.en.md). |
| `space`    | `cpu`    | Which memory the address counts in, `cpu` or `ram`, as [the two spaces](#the-two-spaces) tell them apart.    |
| `lines`    | `16`     | How many rows tall the panel is.                                                                             |
| `width`    | `16`     | How many bytes a row holds.                                                                                  |
| `noscroll` | absent   | Leaves the wheel to the page: the dump [does not scroll](#moving), though it can still be moved.             |
| `label`    | `Memory` | The panel's heading, and the name [other panels](#moving) offer it under.                                    |

`Space` and `At` are under the heading, always in view, because a reader works the panel with them. `At` is `base` under another name. The options menu holds the rest:

| Option              | What it does                                                                                       |
| ------------------- | -------------------------------------------------------------------------------------------------- |
| `Label`             | Sets `label`. The panel is built again under the new name, at the same address                     |
| `Lines` and `Width` | Set `lines` and `width`. The panel is built again at the new size, at the same address             |
| `Scroll`            | Checked while the dump scrolls. Clearing it sets `noscroll`, and checking it takes `noscroll` away |

A dump moved by any means writes its new `base` and `space` back onto the element, as [every panel](../panels/index.en.md#the-heading-and-its-options) writes its options. So a `base`, a `space` or a `noscroll` set on the element is [followed in place](../panels/index.en.md#attributes), without building the panel again.

## The two spaces

| Space | What it reads                              | Addresses                                                                                                                                                    |
| ----- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `CPU` | What the processor can see at this instant | Four digits                                                                                                                                                  |
| `RAM` | The machine's own memory                   | Five digits on a 6128 or a +2, whose memory is twice what the processor can reach at once. Four on a machine whose memory is no wider than its address space |

The two differ wherever a ROM is paged in. There the processor reads the firmware, and the memory underneath still holds whatever was written to it.

The two are also offset wherever a machine's memory does not begin at zero. A 48K's RAM answers from `&4000`, so its `RAM` zero is the processor's `&4000`. A +2's eight banks lie in order, bank 0 first, whichever of them the processor sees.

## Moving

- **`At` is the address the first row begins at.** The rows are counted from it, not from a multiple of their width, so a dump set at `&C003` reads `&C003`, `&C013` and on down.
- **`At` takes a name as well as an address,** and answers with the address, written with the `&` before it. A name the debugger does not hold is refused in the field.
- **The wheel over the bytes** moves the dump a row at a time, and the rows stay where they fall.

A name is the processor's: the address the program was built to run at, not the bank that holds it. So a name typed while the dump reads `RAM` turns the dump to `CPU`, rather than taking the name's number for a place in the banks.

`noscroll` is for a dump cut to the shape of a screen or a table, where a reader scrolling past wants the page to move. With it, the wheel moves the page and not the dump. A run of typing ends at the last byte instead of moving the dump down a row.

A dump with `noscroll` still moves when it is sent somewhere: by `At`, by `Space`, or by another panel. It is not the disassembly's [`fixed`](../disassembly/index.en.md#fixed), which holds a listing against the processor. Nothing moves a dump but a reader, and `noscroll` refuses only the moves that scroll it.

### Sent from another panel

Other panels send a dump to an address with `Show in` and the dump's label, such as `Show in Memory` or `Show in Game screen`. Each memory panel in the same machine is offered, as [the right button](../panels/index.en.md#the-right-button) sets out. Each sender says which space its address counts in, and the dump turns to that space:

| Sent from                                                                                            | Space                                    |
| ---------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| [An instruction in the disassembly](../disassembly/index.en.md#what-can-be-done-with-an-instruction) | `CPU`                                    |
| [A name in the symbols](../symbols/index.en.md#what-can-be-done-with-a-name)                         | `CPU`                                    |
| A routine in [the profile](../profile/index.en.md)                                                   | `CPU`                                    |
| A pixel of [the CPC's screen](../screen/index.en.md)                                                 | `RAM`, where the video hardware reads it |
| [A byte of the memory overview](../memory-overview/index.en.md#what-can-be-done-with-a-byte)         | The overview's own space                 |

What the dump does when it is sent:

- **The address is put in the middle row,** so what surrounds it is in view. Near either end of the space there is nowhere left to move, and the address is as near the middle as the edge allows.
- **The rows keep their alignment.** The dump moves by whole rows of its own width, so a dump reading a screen eighty bytes to the row still reads it that way after a pixel is sent to it.
- **The panel scrolls into view** if it was out of it.
- **The byte opens for editing,** its value selected, so it can be read and changed at once.

## Editing

Click a byte and its cell becomes a field holding that byte.

- **Two hexadecimal digits commit the byte** and open the next one, so a run of bytes is typed straight through. Past the last row the dump moves down a row to follow.
- **The edit ends at the last byte of the space,** which has none after it, and at the last byte of a dump with `noscroll`.
- **Leaving the field commits what it holds.** So does the dump moving under it: the byte is written where it was opened, and the edit ends.
- **Escape abandons the edit** and leaves the byte as it was. In `At`, it puts back the dump's address. Both follow [the rules for values a reader can change](../panels/index.en.md#values-a-reader-can-change).

A byte written in `RAM` goes to its bank. A byte written in `CPU` goes wherever the processor would have stored it.

## What can be done with a byte

The right button on a byte offers what the panel can do with it. A byte's character in the text column offers the same:

| Space | Offered                                                                                                                                                                  |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `CPU` | `Add breakpoint…`, which opens [the breakpoint form](../breakpoints/index.en.md#setting-one) with the address already in it                                              |
| `RAM` | `Rewind to the write`, which rewinds the machine to the instruction that last stored the byte, while [the record](../record.en.md#where-a-byte-came-from) still holds it |

A breakpoint is set on an address the processor can reach, so `RAM` offers none. The record keeps each store under the physical address it landed on, so only `RAM` offers the rewind. Where a byte has neither, the browser's context menu opens.

## How a byte is drawn

- **A byte the dump was sent to** is drawn in dark text on blue, in both columns, until the dump is moved by any other means.
- **A byte that [has changed](../panels/index.en.md#what-has-changed)** is lit, whether a step wrote it or a reader typed over it.
- **A dump that has moved** takes what it now shows as the values before the move, or every byte would be lit at once. Nothing is lit for coming into view, and what was lit before the move is plain after it.
- **A zero is dim,** so the shape of written data shows against the memory around it.
