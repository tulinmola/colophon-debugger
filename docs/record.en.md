---
title: The record
description: The last few seconds of the machine, kept as whole machines and the stores between them, and what a debugger can ask of them.
order: 9
---

A machine that has gone wrong went wrong a moment ago, and by the time anyone notices, the moment has been overwritten by the ones after it. The record keeps those moments, so that the question can be asked late and still answered.

The record is not a panel and has no element of its own. It is the machine's recent past, kept by the host that runs it. [The controls](controls/index.en.md) move the machine through it, and [the screen](screen/index.en.md), [the memory](memory/index.en.md) and [the memory overview](memory-overview/index.en.md) reach into it to say where a byte came from.

## What is kept

| Kept                                                                                                      | How many                                  | Each one                                                                                                                  |
| --------------------------------------------------------------------------------------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| A whole machine, every standard frame's worth of ticks                                                    | 128, a little over two and a half seconds | The processor mid-instruction, every part wired to it, and the whole of RAM, at as many bytes as the widest machine takes |
| A store the processor made                                                                                | The last 524,288                          | The address the byte landed at, and the instruction that sent it                                                          |
| A moment a profiling frame began or ended, once [the profile](profile/index.en.md) has been given a start | The last 4,096                            | Where it cuts the record                                                                                                  |

The module asks the page for 32MB when it loads, and never grows. The record is three quarters of it.

Nothing is added to the machine to do this. Every store crosses the pins the tick already returns, which is [the tap the emulator was built around](../emulator/observation.en.md#the-bus-is-already-the-tap). The state kept a frame apart is a structure copy of memory the host already owns.

On every tick the record asks the machine one thing: whether it is between instructions. The answer is what stamps a store with the instruction that made it. Over 600 frames, the whole record costs 1.9% of the machine's speed.

## Standing in the past

A moment is reached by loading the state before it and running the machine forward to the tick asked for. Nothing is undone, no store is ever put back, and the machine is never run backwards.

The picture is drawn by running forward. A state does not carry the framebuffer, which would be two and a half times the size of the machine it belongs to. So a seek starts far enough back to run a whole frame's worth of ticks, and the beam sweeps over every sample of the raster on the way.

Far enough back may be more than one state back. A value written from outside is kept as a state of its own wherever the machine happened to be, and two of those can lie closer together than a frame.

The [stamps of what was written, read and executed](memory-overview/index.en.md#the-heat) are not carried in a state either:

- **What was stamped at or after the state a replay starts from** is forgotten, and stamped again as the replay passes it.
- **What was stamped before that state** is kept, because it happened all the same.
- **Moving forward,** what lies between where the machine was and that state is not replayed. So a byte touched only there shows the touch before it.

The machine is left [between instructions](controls/index.en.md#between-instructions), so the moment landed on is the first boundary at or after the one asked for. It is at most a couple of dozen T-states later, and never earlier.

Going back a grain takes two seeks. The record keeps whole machines and the stores between them, not the length of an instruction, a scanline or a character row, which the program decides. So the machine is rewound further back and run forward twice: once to find where the grain began, and once to stop there.

How far back to rewind is not guessed. The states are searched newest first, one span at a time. So a program that has stopped finishing frames is searched back over as many spans as the record holds.

## The history a rewind leaves

Rewinding drops nothing from the record. The machine can be scrubbed back and forth across the whole of it, and `Now` returns it to where it was.

Running the machine from a rewound position, or editing it there, drops everything the record held past that moment.

An edit reaches the machine without a tick passing, and no replay of the ticks around it would arrive at the machine as edited. So each of these is kept as a state of its own:

- a [register written into](z80/index.en.md);
- an [ink changed](gate-array/index.en.md);
- a byte poked into memory;
- a key pressed.

## Where a byte came from

The right button offers `Rewind to the write` wherever the record still holds the store that wrote a byte:

| Panel                                                                           | Over                              |
| ------------------------------------------------------------------------------- | --------------------------------- |
| [The screen](screen/index.en.md#what-can-be-done-with-a-pixel)                  | A pixel                           |
| [The memory](memory/index.en.md#what-can-be-done-with-a-byte)                   | A byte, read as the banks hold it |
| [The memory overview](memory-overview/index.en.md#what-can-be-done-with-a-byte) | A byte, in either space           |

It rewinds the machine to the instruction that stored that byte, with the store still to come. So the next ▶ makes the write happen again, under a program counter that names the instruction responsible.

Asked again from there, it goes back to the store before that one, and to the one before that, as far back as the machine can be rewound. A quiet program stores so rarely that the stores reach further back than the states. A store older than the oldest state cannot be rewound to, so it is not offered.

Only physical addresses are kept, the video hardware's own view of memory. On a CPC, a byte the processor sees at &4000 is in a bank that could only be named by walking the paging backwards. So the two panels offer the write over different readings:

- **The memory** offers the write only over its `RAM` reading.
- **The memory overview** offers it over the processor's space too, and names the bank by the paging as it is now.

On a machine whose map never moves, the two readings differ only by where its memory begins.

[Step out](disassembly/index.en.md#stepping) asks the same question of the stack, word by word, to learn which of its words a call wrote. Those words sit at addresses in the processor's own space. So it names each word's bank by the paging as it is now, not as it was when the word was written. That is the same bank, unless the program has paged its own stack away since.

## What it cannot answer

- **A moment older than the window.** The record starts where the machine did, and forgets from the far end as it fills.
- **A byte changed by anything but the processor,** such as a snapshot loaded over it or a reader's own edit. The record holds what the processor stored, so such a byte has no instruction to name and is not among the stores.
- **The disc.** A state carries the drive and the controller, so the motor, the head's cylinder and the command in flight all rewind. The medium is bytes the machine borrows in place, and 128 copies of one would cost more than the whole record does. So a rewind puts the head back and leaves [the disc](disc/index.en.md) where it is.
- **A tape's bytes,** on the same ground. The deck and the block it is playing are in the machine's state, so a loading rewinds and replays even though what it loads from does not. [The tape](tape/index.en.md#rewinding-a-tape) says where a rewind leaves the reel.

The disc and the tape are left out by design. The record is the machine's own past, and a disc or a tape is something a reader put into the machine rather than a part of it.

So a program that writes to a disc is not replayed exactly. Standing in the past means running the machine forward again, and a machine run forward across a write to a disc reads back what it wrote, because the disc already carries it. A program that writes a sector and reads it again differs on replay, and so does whatever it did with what it read. Everything else the machine did is built again from the record.

The picture is the one thing replayed rather than kept, and it is replayed on an assumption: that a standard frame's worth of ticks sweeps the beam over the whole raster once. A program that makes its machine's frame another length breaks that assumption, as one reprogramming a CPC's 6845 can. A Spectrum's frame is fixed and cannot be changed. On a frame of another length, a moment landed on can show samples the replay never reached.

Every other panel reads state the record itself carries, and is exact wherever the replay that reached it was.
