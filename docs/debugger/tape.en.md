---
title: The tape
description: The deck a tape goes into, the reel one machine turns for itself and the other leaves to a reader, and what the machine hears at the head.
order: 23
---

A tape is played, not read. Nothing here hands the machine a byte: what reaches it are the edges those bytes were recorded as, and a loader measures the time between them and decides for itself what it has heard. That is why what this panel shows moving is a reel, and not a file it has opened.

`<colophon-tape>` is the panel of [the deck](../hardware.en.md). It shows what is in it, turns the reel, and is where a tape goes in and comes out.

```html
<colophon-tape></colophon-tape>
```

## Who turns the reel

A Spectrum has no motor line. What it writes to tape leaves by the MIC socket, or a +2's by a pin to the datacorder in its case, and no wire runs back the other way, so the machine can neither start the reel nor stop it: a reader presses ▶ and it turns until the tape runs out, until a mark on it says to stop, or until the reader stops it. Loading is therefore the thing it was in 1983 — `LOAD ""`, then PLAY, in that order, because a tape already running has played the pilot the loader is waiting to hear.

A CPC has one, on bit 4 of the 8255's port C, and its firmware energises it the moment it goes looking for a header. So the machine presses PLAY, and there is no key here to press. Put a tape in and ask the firmware for it — `RUN"` on a 464, and `|TAPE` first on a machine with the disc interface, which holds the filing system until it is told otherwise — then answer it when it asks. The reel starts because the machine started it.

| On the deck | Read                                                                          |
| ----------- | ----------------------------------------------------------------------------- |
| `HEAD`      | The level at the play head, which is the whole of what a loader has to go on. |
| `REEL`      | Whether the reel is turning, where the board decides that for itself.         |
| ▶ / ▮▮      | Turns the reel or stops it, where the board leaves it to a reader.            |
| `+`         | Opens the reader's own file picker and puts what it finds in the deck.        |
| `×`         | Takes the tape out.                                                           |

`×` is dark while the deck is empty, and ▶ with it where there is one, because there is nothing there to take or to turn.

A tape goes in, and comes out, through [the deck's element](../hardware.en.md): the file picked is given to it, and its `src` names the tape from then on, which is how [a session](../sessions.en.md) keeps it there. A page that wrote no deck has one written for it.

`REEL` says the reel is turning, which is not quite the motor line: the reel follows the line [50ms late, when it rises and when it falls](../../emulator/cpc/cassette.en.md#the-reel), and a deck with no tape in it, or one whose tape has run out, stands still however high the line is. That is the reading the machine and the loader both go by, and there is no other here — the line itself is a fact the board keeps to itself.

The head is one bit, and each machine reads it somewhere of its own: bit 6 of a read of port `&FE` on a Spectrum, bit 7 of the 8255's port B on a CPC. Watching it against the disassembly is watching a loader work.

## The bar is the image, not the minutes

The bar says how far into the image the head has reached, against how long the image is. A tape carries no other measure: a block records its own timings, so how long what remains will take is not known until it is played. Blocks are played in order and the bar goes forward, stepping back only where a loop plays a block of data again, so it is a fair account of the loading even though it is not a clock.

A tape begins with its leader tape. A rewound cassette has clear tape in front of the head, which carries nothing, where an image begins at its first sound, so [the deck plays 5.7 seconds of silence first](../../emulator/cpc/cassette.en.md#the-leader-tape), less whatever silence the image kept in front of its first edge. The bar stands at the start while it passes.

A tape at its own speed takes the minutes it took then, which is why [the controls](controls.en.md#faster-than-it-ran) carry a speed. It multiplies the machine's own time, not the record's: everything a tape does at 8× is what it does at 1×, arriving sooner.

## Which tapes it takes

`.tap` and `.tzx`, which are [the two a Spectrum's tapes came in](../../emulator/spectrum/tape.en.md#the-two-formats), and `.cdt`, which is a `.tzx` under [the name the CPC gave it](../../emulator/cpc/cassette.en.md#the-formats) — two formats under three names, told apart by the signature a `.tzx` opens with rather than by what the file is called. A `.tap` is bare blocks replayed at the firmware's own timings, so it carries only what the firmware's own loader can read; a `.tzx` records the timings themselves, block by block, which is what a tape that brought a loader of its own needs, and most commercial releases brought one.

A CPC's deck takes the `.cdt` and the `.tzx` and refuses the `.tap`, whose timings are the Spectrum ROM's and which no CPC firmware can read. The picker offers each machine only the formats its own deck will take.

The image is given two megabytes, which is a great deal more than a Spectrum's own tapes need and enough for the long ones.

## When a tape is refused

A tape is somebody else's file and is trusted for nothing. The blocks that record a waveform sample by sample, the ones that build their data from a table of symbols, and the ones that send the tape elsewhere — jumps, calls and menus — are refused when the image is opened rather than played wrongly, because a tape whose blocks are visited out of order is one the player would silently get wrong. A loop is played, its blocks as many times as it asks; one inside another, one never closed or closed without being opened, and one asking for no passes at all are refused with them. So is a block named by a byte the player does not know: an unknown byte says nothing about how long the block is, and a player that guessed would read everything behind it as something else.

A refusal is printed under the deck in plain words, and it is the whole tape and not one block. A tape that cannot be played leaves the deck empty, and it has to: the bytes the picker just delivered are the very bytes the tape that was in there was being read from. An image too large for the room a tape is given is refused before anything is written at all — though one put in through the deck's element has taken the tape before it out already, as a hand at a real deck does.

A tape the page's `src` names in [the deck's element](../hardware.en.md) when the machine is built is read while it is being built, so a bad one stops the building: no machine arrives, no panel begins watching, and the page stands empty with the reason thrown into the browser's console. One put in later, from this panel or by the page, is refused [with `medium:failed`](../hardware.en.md#when-it-is-refused), and the machine runs on. A tape put in from this panel is let go when it is refused, whenever that is, so the machine is never built from it again.

## A multiload waits for PLAY

A tape can stop before it ends. [A multiload marks the point between its parts](../../emulator/spectrum/tape.en.md#stops-and-the-final-edge), and there the reel stops where a real one would have, with the machine still running and waiting. The mark is for [a machine in 48K mode](../../emulator/spectrum/tape.en.md#stops-and-the-final-edge), so a +2 in 128 BASIC plays straight past it and wants no second press. Pressing ▶ again carries on from the block behind the mark, which is where a real deck's head would be standing — so the parts of a game arrive as the game asks for them, one press each, and the second press is the reader's.

A CPC needs no second press, and could not be given one: no Amstrad block marks a stop, and a reel the board is driving is started again on the next tick whatever stopped it.

## The reel is in the record; the tape is not

The deck and the block being played travel inside the machine's own state, so a moment stood at again finds the reel where it stood and the loader hearing what it heard. A rewind through the middle of a loading is therefore a rewind through the loading, and running forward again plays the same edges in the same order.

The bytes on the tape are not in the record, for the reason [the disc's are not](record.en.md#what-it-cannot-answer): they are a reader's object borrowed in place, and 128 copies of one would cost more than the whole record does. So a rewind puts the reel back and leaves the image where it is — and where the two have come apart, the reel is what gives way. Take one tape out and put another in, and a moment before the change stands the machine at an empty deck: where the reel stood is a fact about a tape that is no longer there, and a reel turning against bytes nobody recorded on it would be reading nothing at all.
