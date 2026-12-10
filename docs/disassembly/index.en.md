---
title: The disassembly
description: The bytes the processor runs read back as instructions, following the program counter or fixed where a reader puts them, under the program's own names where there are any.
order: 21
---

`<colophon-disassembly>` reads the bytes at the program counter back as instructions, each with its address, the bytes it is made of, and what they say. It can be set anywhere else too, and a page may hold several: one following the processor, and others fixed on the routines a reader wants to see it reach.

![A disassembly stopped at &022B: the name line _game_step: first, then fifteen calls from CALL _water_step at &022B to CALL _renderer_step at &0255. The line at &022B is highlighted, and red circles are beside &022B and &0234, CALL _platform_step.](disassembly@2x.png)

```html
<colophon-disassembly lines="16"></colophon-disassembly>
<colophon-disassembly label="Game step" base="_game_step" lines="8" fixed></colophon-disassembly>
```

| Attribute | Default             | Read                                                                                                                          |
| --------- | ------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `lines`   | `16`                | How tall the panel is. It is a count of lines and not of instructions: [a name line takes one of them](#a-name-takes-a-line). |
| `base`    | the program counter | Where the listing begins: an address such as `&022B`, or a name from [the symbol file](../symbols/index.en.md).               |
| `fixed`   | absent              | Keeps the listing where it begins, however the processor moves.                                                               |
| `label`   | `Disassembly`       | The panel's heading, which is what tells several of them apart.                                                               |

[The options menu](../panels/index.en.md#the-heading-and-its-options) holds:

| Option           | What it does                                                                                                                     |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `Label`, `Lines` | The panel is built again under the new name or at the new height, beginning where `base` says.                                   |
| `Base`, `Fixed`  | Only the listing moves, and the attributes are left as written.                                                                  |
| `Symbols`        | Reads the listing back under the program's own names, [as below](#the-names). It is offered only where the debugger holds names. |

`Base` always shows where the listing begins now. It takes a name as readily as an address. A name the debugger does not hold is refused, and [let go](../panels/index.en.md#values-a-reader-can-change) when the menu closes.

The listing reads through the processor's own view of memory, so it shows what the processor would fetch. Where a ROM is paged in, the ROM's instructions appear. A listing fixed on a routine in a CPC's lowest sixteen kilobytes shows the firmware whenever the firmware is paged in over it.

## Following the processor

A listing that is not fixed keeps the program counter in view. The processor may move to an instruction the listing does not show: by a step, a stop at a breakpoint, a step back, a rewind or a jump. Then the listing turns to it, and that instruction becomes the first line.

While the program counter stays among the lines shown, nothing moves. So a loop that fits in the panel is stepped through without the listing moving under the reader.

Of the machine's changes, only the processor's moving scrolls the listing. A byte written into memory, or an ink changed, redraws the lines in place. A reader who has scrolled away is not pulled back by an edit.

A `base` is only where the listing begins. It holds until the processor moves somewhere the listing does not show, and then the listing follows it.

## The highlighted line

The line at the program counter is highlighted, and only when the program counter is exactly at the start of that line's instruction. A stopped machine is always [between instructions](../controls/index.en.md#between-instructions), so there its line is always highlighted.

A running machine is drawn at the end of each frame, wherever the processor happens to be. That is almost always partway through an instruction. The program counter then points into the middle of one and names no line, so no line is highlighted.

## Fixed

A fixed listing stays where it was put, and the line at the program counter is highlighted as the processor passes through. That is what several panels on one page are for: one following, and others watching the routines that matter. The processor's moving never moves a fixed listing. The wheel, `⌖` and `Base` still do.

## Scrolling

The wheel moves the listing one instruction at a time, either way. A few turns and the processor is out of sight. The `⌖` in the heading brings the listing back to the program counter, fixed or not, with the instruction at the program counter as its first line.

Scrolling down is exact. An instruction's length is read from its first byte, so the next instruction begins where it ends.

Scrolling up is not, because a length is only known by reading from an instruction's start, and the start is what is being looked for. So the listing reads back the way it reads forward. It tries each start from thirty-two bytes above its first line down to one byte above. From each it reads forward, and keeps a reading that arrives exactly at the first line.

Readings from different starts fall into step within a few instructions. One that starts close may arrive by another path. `21 34 12` read from its second byte arrives as `INC (HL)` and `LD (DE),A`, where the processor runs a single `LD HL,&1234`. The reading that starts farthest back has had the most room to fall into step, and it is the one taken.

Where no reading arrives, the listing steps back a single byte. Nothing above such a line can be read as instructions running into it. Whatever is there is data, or code reached only by a jump.

In neither direction can the listing tell code from data. Past an instruction that never goes on to the next byte, what follows is read as instructions all the same. A CPC's firmware jumpblock is a column of `RST &08`, each followed by the two bytes of an address. The firmware reads those bytes and the processor never runs them. On a 6128 the listing still writes the bytes after the `RST &08` at `&BB5A` as `CP &93`, and those after the one at `&BB5D` as `DEC (HL)` and `SUB E`. Where a reader knows where code begins, `base` says so.

## Stepping

The three buttons at the heading's right move the processor, not the listing:

| Button    | Runs                                                                                                              |
| --------- | ----------------------------------------------------------------------------------------------------------------- |
| Step over | One instruction, or a whole call or repeating instruction, [as below](#step-over)                                 |
| Step into | One instruction, as ▶ beside the grains in [the controls](../controls/index.en.md) does with `Instruction` chosen |
| Step out  | Until the call the processor is inside has returned, [as below](#step-out)                                        |

They are in the order [Visual Studio Code](https://code.visualstudio.com/docs/debugtest/debugging) and [Chrome's DevTools](https://github.com/ChromeDevTools/devtools-frontend/blob/main/front_end/panels/sources/SourcesPanel.ts) both give them, and drawn like theirs: an arrow that passes over a dot, goes into it, or leaves it. They carry no words, and each names itself when hovered.

### Step over

Over runs one instruction, unless the instruction is one of these:

- a call: `CALL`, `CALL` on a condition, or `RST`;
- a block instruction that repeats: `LDIR` and its kind.

After one of those, over sets an execute breakpoint on the next instruction, the one the call returns to or the repeat ends at, and runs the machine. It is [a breakpoint that serves once](../breakpoints/index.en.md#breakpoints-that-serve-once): it stops the machine there and is removed. A conditional call that is not taken reaches it at once, which is the step the reader asked for. `HALT` is stepped like any other instruction.

Where a breakpoint of the reader's already covers that instruction, over sets none and leaves the stopping to it. An armed one stops the machine there. A disarmed one lets it run on, as the reader asked.

Over's breakpoint stops the machine the first time its instruction runs, which need not be the time the reader meant, as [the breakpoints](../breakpoints/index.en.md#breakpoints-that-serve-once) set out. One not reached stays in that panel and down the side of the listing.

### Step out

Out finds the call the processor is inside, and does at it what over would have done. A stack cannot say which of its words is a return address: a word a routine pushed and one a call pushed look the same. [The record](../record.en.md#where-a-byte-came-from) can, because it keeps every store with the instruction that made it.

So out reads up the stack from the stack pointer, thirty-two words at most, and asks the record who wrote each one. It takes the first word that a call or a restart wrote and that still holds the address of the instruction after that call.

It reaches as far as the record does, and passes over the words it cannot answer for:

- **A call made longer ago than the record remembers,** or before a snapshot was loaded, has no writer to find.
- **A word the routine rewrote after its call pushed it** no longer reads as the call's.
- **The return address an interrupt pushes** is stamped with whatever instruction ran before it.

Out takes the call beyond such words, one level further out. Where it finds none, the panel says `No call on record to step out of` beneath the listing until the panel is next redrawn, and the machine stays stopped where it was.

## BRK

The listing writes the two bytes `ED FF` as `BRK`, whether or not the machine stops on one. [The controls](../controls/index.en.md#break-instructions) set out what a `BRK` is and when the machine stops on it.

## The names

Where the debugger holds [the names of a symbol file](../symbols/index.en.md), a `Symbols` checkbox is among the panel's options, and the listing is read back under the program's own names. Without names the checkbox is not there at all, and the panel is unchanged.

An operand is written as the name of the address it holds: `CALL _renderer_init` where the file has a name for it, `CALL &25C9` where it has none. Every sixteen-bit operand a Z80 instruction carries is read as an address. So a jump, a call, and a register pair loaded with an address or from one are all read the same way. A byte never is one, and is left as a number.

A name at an instruction's address is written above it on a line of its own, with a colon after it, as in the program's source. This is a name line. Where two names share an address, both are written on it.

Above the first instruction of the listing, the name line says one thing more. Where no name begins there, it gives where that instruction is: `_renderer_init+&03`, the routine it is inside and how far past its first byte.

An offset is written dim and with no colon, because the program declares nothing at it: the debugger worked it out. Where no name [reaches](../symbols/index.en.md#how-far-a-name-reaches) the first instruction, there is no name line, and the listing has that line instead.

### A name takes a line

The panel is as many lines tall as `lines` asks for, and stays that tall. A name line does not add a line to it; it takes one from the listing. A panel showing two name lines shows two instructions fewer. So nothing placed below the panel moves while a reader steps through a program.

A name line falling on the last line keeps it, and the instruction it names is not shown until the listing moves.

### Names too long for the panel

Names in a real program can be longer than any instruction the decoding can produce. So a line too long for its column is cut in the middle, keeping its head and its tail: `CALL _rende…OutWaiting`. The whole of it is on the line's title, shown on hover. [The symbols panel](../symbols/index.en.md#narrowing-the-list) cuts its names the same way.

Turning `Symbols` on widens the column that holds the names. Turning it off returns the panel to addresses alone, and to the narrower column those need. Nothing else moves with it: what an instruction is and where it is are read from the machine either way.

## Breakpoints down the side

The column at the left of the listing shows [the breakpoints](../breakpoints/index.en.md) on the instructions in view:

| Shown           | Means                                      |
| --------------- | ------------------------------------------ |
| Nothing         | No breakpoint is there                     |
| A filled circle | A breakpoint, armed                        |
| An open circle  | A breakpoint that is not being watched for |

The circle is the same control the breakpoints panel has: clicking it arms or disarms the breakpoint.

Only execute breakpoints are shown, the ones that stop the machine on reaching an instruction. A read or a write breakpoint on the same byte is not shown here. A span is shown on every instruction it covers, and arming from any of them arms the one breakpoint.

## What can be done with an instruction

The right button on a row opens [the breakpoint form](../breakpoints/index.en.md#setting-one) with the instruction's address already in it. What kind of breakpoint it is, and how far it reaches, are the form's to answer.

It also offers to show that address in each [memory panel](../memory/index.en.md#moving) in the same machine, under its label. That is how the bytes of an instruction are read as bytes.
