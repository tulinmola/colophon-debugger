---
title: The controls
description: Running the machine, stopping it, and moving it either way by a grain — always leaving it between instructions.
order: 13
---

`<colophon-controls>` is where the machine is moved through its own time, in both directions. It runs at the speed the hardware ran, stops, steps on or back by a grain, or stands at any moment the record still holds.

![The controls standing about 30 frames in the past: ▶ to run, ◀ and ▶ either side of the grains with Instruction chosen, and Now. Beneath, Tick 61960213, Frame 777, and Behind −584.2ms in amber, beside a slider whose thumb, in amber, is near its right end.](controls@2x.png)

```html
<colophon-controls></colophon-controls>
```

It has no attributes of its own.

It sets two, so a page's stylesheet can follow it:

| Attribute | Carried while                  |
| --------- | ------------------------------ |
| `running` | The machine runs               |
| `rewound` | The machine stands in the past |

| Option               | What it does                                                                                                     |
| -------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `Speed`              | Multiplies the speed the machine runs at by 1, 2, 4 or 8, [as below](#speed)                                     |
| `Break instructions` | Makes the machine stop on a `BRK` the program carries, [as below](#break-instructions). It is unchecked at first |

The options are in [the options menu](../panels/index.en.md#the-heading-and-its-options) every panel has.

## The buttons

The buttons are on the panel's first line:

| Button                                 | What it does                                                    |
| -------------------------------------- | --------------------------------------------------------------- |
| ▶ / ▮▮                                 | Lets the machine run at the speed the hardware ran, or stops it |
| ◀ ▶                                    | Back one grain, or on by one                                    |
| `Instruction` `Scanline` `Row` `Frame` | Which grain the arrows take                                     |
| `Now`                                  | Back to the newest moment the record reached                    |

The first button shows what pressing it does: ▶ while the machine is stopped, and ▮▮ while it runs.

The arrows give the direction, and the words give the grain. The chosen grain is drawn in blue, and is `Instruction` at first. Pressing another word chooses that grain.

`Scanline` and `Row` follow the machine's own beam counters. So a line and a row are whatever the program has made them, even where it rewrites the CRTC part way down a frame. Stepped by either, [the screen's beam view](../screen/index.en.md#the-beam-view) moves the line between colour and grey down the picture one line or one row at a time.

Stepping over a call, or out of one, is done with [the disassembly's buttons](../disassembly/index.en.md#stepping).

## The counters and the slider

The second line reads [the record](../record.en.md): three counters, and the slider that moves the machine through it.

| Shown    | Read                                                                                                    |
| -------- | ------------------------------------------------------------------------------------------------------- |
| `Tick`   | The machine's own count of T-states since it was built or last loaded from a snapshot                   |
| `Frame`  | The frame the machine is in, counted from one                                                           |
| `Behind` | How far behind the present the machine stands, in milliseconds of its own time, or `now` at the present |
| Slider   | Stops the machine and stands it at any moment the record holds                                          |

On a Spectrum, [the ULA's `Frame`](../ula/index.en.md#what-it-shows) counts from zero instead, so the two read one apart for all but about a line of each frame.

While the machine stands in the past, `Behind` and the slider's thumb are written in amber, as [the colours](../panels/index.en.md#the-colours) set out. `Now` is disabled at the present, and ◀ at the oldest moment the record holds.

## Speed

▶ runs the machine at the speed the hardware ran. `Speed` multiplies it by 1, 2, 4 or 8. At 8× the machine runs eight of its milliseconds for each of the reader's, so [a tape](../tape/index.en.md) that takes minutes to load at 1× loads eight times as fast.

Nothing else changes. The same ticks happen in the same order, and the record counts them the same way. Only the share of the machine's time run each time the browser draws the page is multiplied.

[The machine is silent](../machine/index.en.md#when-it-is-heard) at any speed but 1×.

## Break instructions

`BRK` is a breakpoint written into the program itself, where it was compiled: the two bytes `ED FF`. They are undefined on a Z80, which runs them as eight idle T-states. [WinAPE](http://www.winape.net/help/debug.html) named the pair `BRK`, and later emulators kept both the bytes and the name. [The disassembly](../disassembly/index.en.md#brk) writes it as `BRK` whether or not the machine stops on it.

`Break instructions` decides whether this machine stops on one. It is unchecked at first, so the machine runs the pair as a Z80 does, and a program that runs the two bytes without meaning a breakpoint is not stopped.

With it checked, the machine stops with the program counter on the `BRK`, before the `BRK` has run. That is the moment [an execute breakpoint](../breakpoints/index.en.md#the-three-kinds) stops at, so both stops read the same way. ▶ then runs on past the `BRK`, as it runs on past an execute breakpoint.

A `BRK` is part of the program, not a breakpoint the reader set. [The breakpoints panel](../breakpoints/index.en.md) does not list it, and it cannot be armed or disarmed there. Taking it away is an edit to the program.

A `BRK` costs eight T-states, twice a `NOP`: two microseconds on a CPC. A `BRK` left in a routine timed against the beam moves everything after it two microseconds later. So take a `BRK` out of a routine before timing it.

## Stepping back and on

Both arrows leave the machine where a grain begins. From such a moment the two undo each other to the T-state: ◀ then ▶ brings the machine back exactly where it was.

From partway through a grain they do not. ◀ goes to the start of the grain the machine is inside, and ▶ goes to the start of the next one.

◀ rebuilds the machine from [the record](../record.en.md#standing-in-the-past) and runs it forward to the moment asked for. So the oldest moment the record holds is as far back as the machine goes. ◀ is disabled there, and the slider stops where the record stops.

## Between instructions

Stopping and stepping both leave the machine between two instructions, never partway through one. A machine stopped inside an instruction has a program counter that belongs to no instruction anyone can name. So every panel always reads a machine that can be described.

This is also what makes the two arrows meet. A scanline, a row or a frame often begins partway through an instruction, where the machine cannot stop. So ◀ and ▶ both leave it on the first boundary between instructions inside the grain, which is one moment whichever arrow reached it.
