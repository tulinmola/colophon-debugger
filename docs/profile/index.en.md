---
title: The profile
description: The machine's recent past cut into the passes of the program's own loop, the calls to a routine, or the stretches between two instructions, set side by side.
order: 15
---

The picture keeps one measure and the program keeps another. A game may draw every second frame, or every third when the screen is crowded, and a utility may keep no picture at all. What it keeps is a loop, and one pass of that loop is the unit its author worked in. `<colophon-profile>` cuts [the record](../record.en.md) where an instruction the reader names runs, and again where what it began has ended. It sets the pieces side by side: each is a profiling frame, drawn as long as it took.

![A profile with Start _game_step, &022B beside it, and Mode pass. Its strip, three frames tall, holds a row of bars about two frames tall, the fourth from the right in white. Beneath it, From frame 797 · 2 frames · 39776 µs, and that pass laid out as a tree: the profiling frame, _game_step at 89.5%, _renderer_draw at 71.2%, _renderer_waitForScanline at 23.5%, _renderer_waitForSemaphore at 23.1%, unnamed routines at &1888, &1BC4 and &294A, and an arrow before _renderer_drawRlz3_asm under &294A.](profile@2x.png)

```html
<colophon-profile start="_game_step"></colophon-profile>
```

| Attribute | Default     | Read                                                                                                                |
| --------- | ----------- | ------------------------------------------------------------------------------------------------------------------- |
| `start`   | —           | Where profiling frames begin: an address such as `&297E`, or a name from [the symbol file](../symbols/index.en.md). |
| `mode`    | `pass`      | How each one ends: `pass`, `call` or `until`, [as below](#how-a-profiling-frame-ends).                              |
| `end`     | —           | Where an `until` ends: an address or a name, as `start` takes.                                                      |
| `frames`  | the longest | How many frames tall the strip is. Absent, as many as the longest profiling frame it holds took.                    |
| `lines`   | `16`        | How many lines tall the list is, its column headings among them. The rest are scrolled to.                          |

The fields under the heading hold `start`, `mode` and `end`. The panel follows these three [in place](../panels/index.en.md#attributes), without being built again. [The options menu](../panels/index.en.md#the-heading-and-its-options) holds:

| Option   | What it does                                                                                                  |
| -------- | ------------------------------------------------------------------------------------------------------------- |
| `Frames` | Holds `frames`. The panel is built again at the height asked for, and an empty field takes the attribute away |
| `Lines`  | Holds `lines`, in the same way                                                                                |

The machine keeps one start and one way of ending, and every profile in it reads them. A profile with no `start` of its own shows the ones another has given, and leaves `Mode` and `End` to it.

A profile with a `start` gives the machine its start, mode and end when the panel is built, and again whenever one of the three changes. So where two profiles give different starts, the one that gave its own last wins, and every profile reads that one.

## Where a profiling frame begins

`Start` takes a name or an address, as [a breakpoint's `At`](../breakpoints/index.en.md#what-at-takes) does. Committing it writes `start`: a name as it was typed, an address in hex. A name the symbols do not hold is refused, and an empty field takes the attribute away. The field is edited as [every value a reader can change](../panels/index.en.md#values-a-reader-can-change) is.

Each time the instruction at the start is about to run, a profiling frame begins. A processor halted on a `HALT` fetches the instruction after it over and over, and runs none of it. Those fetches begin nothing. The profiling frame begins once, when the interrupt brings the processor back to run it.

A new start, mode or end begins the profiling frames again. Those cut by the old ones are dropped, not kept beside the new. The record is cut by the new ones only from the moment they are given: what has already run is not cut again.

## How a profiling frame ends

`Mode` holds `mode`. `End` holds `end`, and is shown only in an `until`. It takes a name or an address, and is committed and refused as the start is.

| `mode`  | Each is   | It ends                                                                                    | Left out                                      |
| ------- | --------- | ------------------------------------------------------------------------------------------ | --------------------------------------------- |
| `pass`  | A pass    | Where the next begins                                                                      | Nothing                                       |
| `call`  | A call    | When the call it began with returns                                                        | What runs between a return and the next start |
| `until` | A stretch | When the instruction at `end` is about to run, or at the next start, whichever comes first | What runs from the end to the next start      |

![Three rows over the same eight frames of Abduction's play, frame 1 to frame 8. In the row pass from _game_step, bars about two frames long lie end to end; the first is cut by the left edge, and the last frame and a little more are empty. In the row call of _renderer_draw, bars about a frame and a half long lie with short gaps between them, the first cut by the left edge. In the row until, &297E to &2977, four bars between one frame and one and a half long lie with longer gaps between them.](modes.svg)

The drawing cuts the same eight frames of Abduction's play three ways. Each column is one frame, which on a CPC is 19,968 microseconds.

### Pass

A `pass` ends where the next begins. The profiling frames lie end to end, and every T-state between the first and the last is in one of them. Name an instruction the loop passes once a pass.

In Abduction, `_game_step` is the routine the main loop calls each pass. A profiling frame cut at its entry holds whole calls. Its length wanders about two frames, as the work done before the wait does. The top row of the drawing is cut there, and the pass still running at its right edge has no bar yet.

`&297E` is where the renderer stops waiting for the signal the interrupt raises every second frame. Cut there, almost every pass lasts exactly two frames. The few that do not fall where the game is setting up a level or its menu.

### Call

A `call` ends when the call it began with returns. That is when the stack pointer is above where it was as the start was about to run, by no more than 15 bytes. [Altirra](https://www.virtualdub.org/altirra.html) allows its own function mode the same reach. A routine that borrows the stack pointer to move memory takes it much further, and has not returned.

Nothing names where a call ends. A routine with several `RET`s ends wherever it does. So does one that leaves by a jump into another routine whose `RET` returns for both.

- **A call begun again before it has returned** is counted in the outer one. It may be a routine that calls itself, or one called from an interrupt that lands in it.
- **An interrupt that lands in a call** is counted in it. That includes one the processor takes the moment the call returns, since the interrupt is taken before the instruction returned to runs.
- **A call that never comes back** stays open. It may be a start reached by a jump that leaves no way back, or a routine that abandons its stack. Every start after it is taken to be inside it, and the panel goes on saying that no profiling frame has ended.
- **The start need not be reached by a `CALL`.** On Abduction, `&0038` cut as calls makes a profiling frame of each of the six interrupts a frame, whichever handler the jump there leads to.

In the middle row of the drawing, each call of `_renderer_draw` is a profiling frame. The gaps between them are the rest of each pass.

### Until

An `until` ends when the instruction at `end` is about to run, or at the next start, whichever comes first. What runs from the end to the next start is in no profiling frame. An `until` given no end yet ends each where the next begins, as a pass does.

On Abduction, `&297E` until `&2977` holds each pass's work and leaves out the wait for the signal. In the game's menu that work takes from about 26 milliseconds to a little over the 40 of the two frames a pass is given, as what the menu draws changes. The bottom row of the drawing is cut this way during play, and the gaps between its bars are the waits.

## The strip

One bar is drawn for each profiling frame the record still holds: the oldest at the left, and the latest to have ended at the right. The one still running has no bar until it ends.

The bars share the strip's width between them, and once shared out, the places only ever grow in number. A running record gains one profiling frame and loses another at different moments. A record run on from the past is cut back and fills again from the right. So the bars move along by whole places, instead of all being redrawn narrower and wider.

Where fewer profiling frames than places remain, the places at the left are empty. The width is shared out afresh only once no profiling frame remains, as when the start, the mode or the end is given anew.

A bar is as tall as its profiling frame took. The strip is `frames` frames tall, ruled at each frame, so a bar reaching the second rule took two. One that took longer than the strip runs off the top, and a notch says so.

Without `frames`, the strip is as tall as the longest profiling frame it holds, rounded up to a whole frame, so nothing runs off it. One long one, such as a level being loaded, flattens the rest until it leaves the record. Where the longest took less than a frame, the strip is exactly as tall as it. So calls a few hundred microseconds long are still tall enough to see.

Hovered, each bar names the frame it began in, the count [the controls](../controls/index.en.md) show as `Frame`, and how long it took in microseconds. A pass's bar also says how many frames it spanned: the frame flybacks that fell inside it. A program keeping step with the picture reads in whole numbers, and the microseconds say exactly how close it came. A call or a stretch keeps no step with the picture, and is measured in microseconds alone.

The bar the machine is inside is written in white and the rest are dim, in [the colours](../panels/index.en.md#the-colours) every panel keeps. Beneath the strip the panel describes that one, as `From frame 799 · 2 frames · 40361 µs`.

Where the machine is in none, the panel says how many there are and how long they took:

- **in frames,** where every one is a pass that holds at least one frame flyback;
- **in microseconds,** otherwise.

Pressing a bar stands the machine at the instruction its profiling frame began with, as [the record](../record.en.md#standing-in-the-past) does. Every panel shows that moment, every step goes on from it, and the profiling frame is opened beneath the strip. The present is one press of `Now` in [the controls](../controls/index.en.md) away.

## Inside a profiling frame

A program's time is spent one routine inside another, and beneath the summary the profiling frame the machine is in is laid out that way:

- **Its first line is the profiling frame itself,** the whole of its time.
- **Under it are** the routine it began in, every interrupt taken during it, and whatever was called or jumped to once that routine had returned.
- **Under each routine are the ones it reached,** the longest first, each a step further in.

A routine that reached others carries a triangle before its name. Pressing it folds them away, or unfolds them again. Everything is unfolded at first. A routine folded stays folded in every profiling frame opened after, wherever the same calls reach it.

| Column     | Read                                                                                                                        |
| ---------- | --------------------------------------------------------------------------------------------------------------------------- |
| `Total µs` | The time spent in the routine and in every routine it reached.                                                              |
| `%`        | That time's share of the profiling frame.                                                                                   |
| `Self µs`  | The time spent in the routine alone, halted on a `HALT` included.                                                           |
| `Calls`    | How many times the routine was reached this way in the profiling frame. Blank for the routine the profiling frame began in. |
| `Routine`  | The name [the symbols](../symbols/index.en.md) give its first instruction.                                                  |
| `At`       | The address of its first instruction, unless `Routine` already is one.                                                      |

A routine with no name at its first instruction is written as its address, dim, because the program gave no name there. Every figure is dim too, because the debugger worked each one out.

The right button on a routine offers what it offers on [a name in the symbols](../symbols/index.en.md#what-can-be-done-with-a-name): a breakpoint at its first instruction, and showing it in each memory panel.

### Calls and returns

A routine is where the processor went, never where a name happens to be:

- **A call** is seen when the processor stores its own program counter on the stack, as a `CALL`, an `RST` and the acknowledge of an interrupt each do. The routine called is the address it went to next.
- **A return** is an instruction that raised the stack pointer by one word and went where that word said. It ends the call whose return address that was, and every call made after it.
- **Arriving at a name by any other way,** by a jump or by running on into it, makes a routine of its own under the one left, shown with an arrow before it. It shares that routine's return and ends with it.
- **A jump back to the first instruction of a routine** already passed through on the way returns to it, as a loop to its own start does.
- **A name the processor never arrives at** never becomes a routine: one given to a variable, a table, or the operand of an instruction the program rewrites.

What runs after the routine the profiling frame began in has returned is the profiling frame's own, and is its `Self`. In a `call` that is nothing. In a `pass` begun at a routine's entry, it is the loop that calls it.

### Interrupts

An interrupt is listed under the profiling frame, not under the routine it happened to interrupt. So a routine's time is only the work it did itself.

An interrupt is seen by the acknowledge on the processor's pins, `M1` with `IORQ`. It is written `interrupt` unless a name is at the address it went to. A named handler reached through a jump, as Abduction's six are through `&0038`, is listed under it as a routine of its own.

### Unusual stacks

Calls are read from the stack. A program that does not keep its stack the way calls do is read as well as it can be:

- **A routine that rewrites its return address** and returns somewhere else ends the latest call whose return address the stack has risen past.
- **A routine that takes its return address off the stack** and goes on without returning, to read parameters stored after its `CALL`, stays open. Its caller's code is counted in it, until its caller returns or another call stores its return address where that one lay.
- **A routine that calls through another that only jumps,** as SDCC calls through a function pointer with `___sdcc_call_hl`, shows that one as the routine called. The real one, where it has a name, is a jump under it.
- **Two banks' code at the same address is one routine,** because addresses are the processor's.
- **A profiling frame holds 4,096 routines and calls 256 deep.** Past either, a call is counted in its caller.

### How the time is counted

Nothing is counted while the machine runs. When the machine moves into another profiling frame, the record replays that one from its first instruction to its last. Every T-state is set against the routine running. Then the machine is put back where it was, with [the heat](../memory-overview/index.en.md#the-heat) left as it was found.

A T-state in which the machine holds the processor between two instructions is set against the first, as a step counts it. So is the acknowledge that brings an interrupt in.

A pass of a frame or two is replayed in tens of milliseconds, and a longer one in proportion to its length. Like every replay, it is bound by [what the record cannot answer](../record.en.md#what-it-cannot-answer).

## How many it keeps

The cuts are kept as [the stores](../record.en.md#what-is-kept) are. They are made while the machine runs, never while the record replays a moment it already holds. They are dropped past any moment the machine is run on from. Only those the record can still stand the machine on are drawn, which is a little over two and a half seconds.

It holds the latest 4,096 cuts, thirty-two a frame across the whole record. A pass takes one cut, and a call or a stretch two. So a routine called more than sixteen times a frame loses its oldest calls before the record loses them. A strip with more bars than it has room for loses the oldest at its left edge.
