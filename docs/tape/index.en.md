---
title: The tape
description: The deck a tape goes into, the reel one machine turns for itself and the other leaves to a reader, and what the machine hears at the head.
order: 30
---

A tape is played, not read. Nothing here hands the machine a byte: what reaches it are the edges those bytes were recorded as, and a loader measures the time between them and decides for itself what it has heard. That is why what this panel shows moving is a reel, and not a file it has opened. `<colophon-tape>` is the panel of [the deck](../hardware.en.md): it shows what is in it, turns the reel, and puts a tape in or takes one out.

![The tape panel of a 48K with game.tzx in the deck and the reel turning: the bar at its start, HEAD at a dot, then ▮▮, + and ×.](tape@2x.png)

```html
<colophon-tape></colophon-tape>
```

It has no attributes of its own.

## The deck

| Shown    | Read                                                                                                    |
| -------- | ------------------------------------------------------------------------------------------------------- |
| The name | The file the tape was read from.                                                                        |
| The bar  | How far into the image the head has reached, against how long the image is. White while the reel turns. |
| `HEAD`   | The level at the play head, `1` or `.`. It is the whole of what a loader has to go on.                  |
| `REEL`   | Whether the reel is turning, on a CPC, which decides that for itself.                                   |
| ▶ / ▮▮   | Turns the reel or stops it, on a Spectrum, which leaves that to a reader.                               |
| `+`      | Opens a file picker and puts the tape chosen in the deck.                                               |
| `×`      | Takes the tape out.                                                                                     |

`×` is disabled while the deck is empty, and so is ▶ where there is one, because there is nothing there to take or to turn.

A tape goes in and comes out through [the deck's element](../hardware.en.md). `+` gives the chosen file to it, and its `src` names the tape from then on, which is how [a session](../sessions/index.en.md) keeps it there. A page that wrote no deck has one written for it.

The head is one bit, and each machine reads it in a place of its own. A Spectrum reads bit 6 of port `&FE`, and a CPC bit 7 of the 8255's port B. Watching it against [the disassembly](../disassembly/index.en.md) is watching a loader work.

## Who turns the reel

- **A Spectrum has no motor line.** What it writes to tape leaves by the MIC socket, or on a +2 by a pin to the datacorder in its case. No wire runs back the other way, so the machine can neither start the reel nor stop it. A reader presses ▶, and the reel turns until the tape runs out, until it reaches a stop, or until the reader stops it.
- **A CPC has one,** on bit 4 of the 8255's port C, and its firmware energises it the moment it goes looking for a header. So the machine starts the reel itself, and the panel shows `REEL` instead of a button to press.

On a Spectrum, type `LOAD ""` first, then press ▶. The order matters, because a tape already running has played the pilot the loader is waiting to hear.

On a CPC, put a tape in and ask the firmware for it. Type `RUN"` on a 464. A machine with a disc interface holds the filing system until it is told otherwise, so type `|TAPE` first there. Then answer the firmware when it asks.

`REEL` says the reel is turning, which is not quite the motor line. The reel follows the line [50ms late, when it rises and when it falls](../../emulator/cpc/cassette.en.md#the-reel). A deck with no tape in it, or whose tape has run out, does not turn however high the line is. The reel is what the machine and the loader both go by, and the panel does not show the line itself.

## The bar

The bar measures the image, not the minutes. A tape carries no other measure: a block records its own timings, so how long the rest will take is not known until it is played. Blocks are played in order and the bar goes forward, stepping back only where a loop plays a block of data again.

A tape begins with its leader tape. A rewound cassette has clear tape in front of the head, which carries nothing, where an image begins at its first sound. So [the deck plays 5.7 seconds of silence first](../../emulator/cpc/cassette.en.md#the-leader-tape), less whatever silence the image kept in front of its first edge. The bar stays at the start while it passes.

A tape played at 1× takes as long as it did on the hardware, which is why [the controls](../controls/index.en.md#speed) carry a speed. The speed changes only how fast the machine's time passes: everything a tape does at 8× is what it does at 1×, arriving sooner.

## Which tapes it takes

| Format | Holds                                                                                    | Spectrum | CPC      |
| ------ | ---------------------------------------------------------------------------------------- | -------- | -------- |
| `.tap` | Bare blocks, replayed at the firmware's own timings                                      | Takes it | Refuses  |
| `.tzx` | The timings themselves, block by block                                                   | Takes it | Takes it |
| `.cdt` | A `.tzx` under [the name the CPC gave it](../../emulator/cpc/cassette.en.md#the-formats) | Takes it | Takes it |

`.tap` and `.tzx` are [the two formats a Spectrum's tapes came in](../../emulator/spectrum/tape.en.md#the-two-formats), so the three names are two formats. They are told apart by the signature a `.tzx` opens with, not by what the file is called.

- **A `.tap` carries only what the firmware's own loader can read,** because it is replayed at the firmware's timings.
- **A `.tzx` records the timings themselves.** A tape that brought a loader of its own needs that, and most commercial releases brought one.
- **A CPC refuses a `.tap`,** whose timings are the Spectrum ROM's and which no CPC firmware can read.

The file picker offers each machine only the formats its own deck takes. A tape is given two megabytes, a great deal more than a Spectrum's own tapes need and enough for the long ones.

## When a tape is refused

These are refused when the image is opened, rather than played wrongly, as [the emulator sets out](../../emulator/spectrum/tape.en.md#asked-for-and-not-given):

- **Blocks that record a waveform sample by sample.**
- **The Generalized Data Block,** which builds its data from a table of what the TZX format calls symbols.
- **Blocks that send the tape elsewhere:** jumps, calls and menus. The deck would silently get wrong a tape whose blocks are visited out of order.
- **A loop the format forbids:** one inside another, one never closed, one closed without being opened, and one asking for no passes at all. Any other loop is played, its blocks as many times as it asks.
- **A block named by a byte the deck does not know.** An unknown byte says nothing about how long the block is, and a deck that guessed would read everything behind it as something else.

A refusal is printed under the deck in plain words, [in red](../panels/index.en.md#the-colours). It refuses the whole tape, not one block.

- **A refused tape leaves the deck empty.** The new image is read into the bytes the tape already in the deck was read from, so that tape cannot survive it.
- **An image larger than two megabytes is refused before any of it is written.** One put in through the deck's element has already taken out the tape before it.
- **A tape a page's `src` names, or one put in from this panel,** is refused as [the hardware](../hardware.en.md#when-an-image-is-refused) sets out.

## Multiloads

A tape can stop before it ends. [A multiload puts a stop between its parts](../../emulator/spectrum/tape.en.md#stops-and-the-final-edge), and there the reel stops where a real one would have, with the machine still running and waiting. Pressing ▶ again carries on from the block after the stop, which is where a real deck's head would be.

- **A +2 in 128 BASIC** plays straight past the stop and wants no second press, because [the stop is for a machine in 48K mode](../../emulator/spectrum/tape.en.md#stops-and-the-final-edge).
- **A CPC** needs no second press: no Amstrad block asks for a stop, and a reel the machine is driving is started again on the next tick, whatever stopped it.

## Rewinding a tape

The deck and the block being played are in the machine's state, so a rewind puts the reel back where it was and the loader hears again what it heard. Running forward again plays the same edges in the same order. The tape's bytes are not rewound, as [the record](../record.en.md#what-it-cannot-answer) sets out.

A rewind to a moment before the tape was changed finds the deck empty. The reel's place belongs to the tape that was taken out, and the deck does not play it against the bytes of another.
