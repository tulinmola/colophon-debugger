---
title: The hardware
description: What is fitted to a machine and connected to its sockets, and the discs and tapes put into what is connected.
order: 3
---

A machine is its firmware and its chips, and a page names it by its model. What is fitted to it or connected to one of its sockets is hardware, which the page writes for itself even where it came in the machine's case, and a disc or a tape is something else again: somebody else's object pushed into a drive or a deck. A page writes each of them as an element inside the debugger, in the shape the hardware has, so that what is fitted holds what is connected to it.

```html
<colophon-debugger machine="cpc464">
  <colophon-deck src="game.cdt"></colophon-deck>
  <colophon-disc-interface>
    <colophon-disc-drive unit="0" src="game.dsk"></colophon-disc-drive>
    <colophon-disc-drive unit="1"></colophon-disc-drive>
  </colophon-disc-interface>
  <!-- panels -->
</colophon-debugger>
```

None of them takes room on the page. What a drive or the deck holds is shown by [the drawers](debugger/disc.en.md) and [the tape panel](debugger/tape.en.md), under the name read from its `src`.

## The elements

| Element                     | Stands in        | Read                                                                                                                                                                                                                         |
| --------------------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `<colophon-disc-interface>` | the debugger     | The disc controller, a µPD765A, with the AMSDOS ROM that comes with it. A CPC's alone: the 664 and the 6128 have one in their case, and a 464 was given one by Amstrad's DDI-1, plugged into the expansion port at the back. |
| `<colophon-disc-drive>`     | a disc interface | A drive connected to one of the controller's units.                                                                                                                                                                          |
| `<colophon-deck>`           | the debugger     | The cassette deck on the machine's tape socket: the one built into a 464's case or a +2's, or a recorder plugged into any other.                                                                                             |

| Attribute | On                  | Read                                                                                                                                                                                                                          |
| --------- | ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `unit`    | a drive             | The controller's unit it is connected to: `0`, which AMSDOS calls drive A, or `1`, drive B; without one it is connected to `0`.                                                                                               |
| `src`     | a drive or the deck | The image it holds, fetched relative to the page; without one it stands empty. A `blob:` or a `data:` URL has no path to read a name from, so one made for a file carries the file's name in its fragment, `blob:…#game.dsk`. |

A disc interface written into a machine that has no use for one, as a Spectrum has not, is the page's error, and it is not guarded: a disc put into one of its drives fails, as a panel placed in a machine without the chip it watches does.

## What the board has today

Wherever a disc interface is fitted, a drive stands on unit 0 and another on unit 1, whatever the page writes: the one on unit 0 with one head, as the 664's and the 6128's own 3" drives have, and the one on unit 1 with two. A drive element is where the page puts a disc into one of them, and a drive left unwritten is the same drive standing empty. Every machine has a deck on its tape socket in the same way, written or not. The board cannot yet be told which drives are connected or how many heads each has, and until it can the elements claim no more than it does.

## When it changes

The disc interface is part of what the machine is built from, since the firmware looks for AMSDOS as it starts, so one fitted or taken off once the machine stands builds the machine again, standing in the same panels. One taken off takes its drives and their discs with it. One moved with the debugger is fitted still. A machine with none has [the drawers](debugger/disc.en.md#without-a-disc-interface) offer one, and fitting it writes the interface and its two drives into the debugger.

A disc or a tape in a device when the machine is built is in it before the machine runs a tick. The debugger waits for each one to arrive, puts it in once the machine is built and any snapshot laid over it, and only then announces `machine:ready`. A snapshot carries nothing about the drives or the deck, so a disc put in after one is the same machine as a disc put in before, and [the record](debugger/record.en.md) begins with it in the drive.

A `src` that arrives or changes once the machine stands puts its image in while the machine runs, as a disc goes in: nothing is rebuilt and nothing stops. A `src` taken away, or the device that held it, takes the medium out. A device moved with the debugger keeps what it holds, as the machine does. [The drawers](debugger/disc.en.md) and [the tape panel](debugger/tape.en.md) put a disc or a tape in, and take one out, through these same elements: a reader's file is given to the element, whose `src` names it from then on, and an element the page left unwritten is written for it. So what the elements say is what the devices hold, whoever put it there — unless a script puts a medium into the machine directly, which the elements do not follow.

The debugger takes the media once the machine is built and waits for them to be fetched, so a `src` that arrives, changes or leaves during that wait builds the machine again, from the devices standing then.

## When it is refused

An image is refused by the device it was meant for, which says why. One a page's `src` names and the machine refuses while it is being built stops the building, as a bad snapshot does: no machine arrives, and the debugger announces `machine:failed` with the reason — `Drive A refuses game.dsk: the image does not begin like a disc image`. A `src` changed or taken away after that builds the machine again. One refused while the machine runs leaves the machine running, and the device announces `medium:failed` with the same reason, which rises through the debugger to the page.

A reader's file given to a device is let go when it is refused, so that nothing is built from it again: the device takes its `src` away and announces `medium:failed`. Refused while the machine is being built, it stops nothing, and the machine is built without it.
