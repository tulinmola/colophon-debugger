---
title: The hardware
description: What is fitted to a machine and connected to its sockets, and the discs and tapes put into what is connected.
order: 7
---

A machine is its firmware and its chips, and a page names it by its model. What is fitted to it, or connected to one of its sockets, is hardware, and the page writes it for itself even where it came in the machine's case. A disc or a tape is something else again: somebody else's object pushed into a drive or a deck. A page writes each of them as an element inside the debugger, in the shape the hardware has, so that what is fitted holds what is connected to it.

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

None of these elements takes room on the page. What a drive or the deck holds is shown by [the discs panel](disc/index.en.md) and [the tape panel](tape/index.en.md), under the name read from its `src`.

## The elements

| Element                     | Inside           | Read                                                                                                                                                                                                                               |
| --------------------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `<colophon-disc-interface>` | The debugger     | The disc controller, a µPD765A, with the AMSDOS ROM that comes with it. Only a CPC takes one: the 664 and the 6128 have one in their case, and a 464 was given one by Amstrad's DDI-1, plugged into the expansion port at the back |
| `<colophon-disc-drive>`     | A disc interface | A drive connected to one of the controller's units                                                                                                                                                                                 |
| `<colophon-deck>`           | The debugger     | The cassette deck on the machine's tape socket: the one built into a 464's case or a +2's, or a recorder plugged into any other                                                                                                    |

| Attribute | On                  | Default | Read                                                                                                                                                                                                         |
| --------- | ------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `unit`    | A drive             | `0`     | The controller's unit it is connected to: `0`, which AMSDOS calls drive A, or `1`, drive B                                                                                                                   |
| `src`     | A drive or the deck | —       | The image it holds, fetched relative to the page. Without one it is empty. A `blob:` or a `data:` URL carries the file's name in its fragment, `blob:…#game.dsk`, because it has no path to read a name from |

A disc interface written into a machine that has no use for one, as a Spectrum has not, is the page's error. It is not guarded. A disc put into one of its drives fails, as a panel placed in a machine without the chip it watches does.

## The two drives

Wherever a disc interface is fitted, two drives are connected to it, whatever the page writes:

| Unit | AMSDOS calls it | Heads                                               |
| ---- | --------------- | --------------------------------------------------- |
| `0`  | Drive A         | One, as the 664's and the 6128's own 3" drives have |
| `1`  | Drive B         | Two                                                 |

A drive element is where the page puts a disc into one of them. A drive left unwritten is the same drive, empty. Every machine has a deck on its tape socket in the same way, written or not.

## Changing the hardware

The firmware looks for AMSDOS as it starts, so the disc interface is part of what the machine is built from. Fitting a disc interface, or taking one off, after the machine is built builds it again, in the same panels.

- **Taken off,** it takes its drives and their discs with it.
- **Moved to another place on the page with the debugger,** it stays fitted.
- **On a machine with none,** [the discs panel](disc/index.en.md#without-a-disc-interface) offers one. Fitting it writes the interface and its two drives into the debugger.

### As the machine is built

A disc or a tape in a device when the machine is built is in it before the machine runs a tick. The debugger waits for each one to arrive. It puts each in once the machine is built and any snapshot laid over it, and only then announces `machine:ready`.

A snapshot carries nothing about the drives or the deck, so a machine started from a snapshot still holds the disc and the tape the page names. [The record](record.en.md) begins with them in place.

The debugger waits for the media to be fetched once the machine is built. A `src` that arrives, changes or leaves during that wait builds the machine again, from the devices on the page then.

### While the machine runs

- **A `src` that arrives or changes** puts its image in while the machine runs, as a disc goes in. Nothing is rebuilt and nothing stops.
- **A `src` taken away,** or the device that held it, takes the medium out.
- **A device moved with the debugger** keeps what it holds, as the machine does.

[The discs panel](disc/index.en.md) and [the tape panel](tape/index.en.md) put a disc or a tape in, and take one out, through these same elements. A reader's file is given to the element, whose `src` names it from then on. An element the page left unwritten is written for it.

So what the elements say is what the devices hold, whoever put it there. The exception is a script that puts a medium into the machine directly, which the elements do not follow.

## When an image is refused

An image is refused by the device it was meant for, which says why: `Drive A refuses game.dsk: the image does not begin like a disc image`. What follows depends on whose image it is and when it is refused.

| The image       | Refused                    | What happens                                                                                                                                                                                                          |
| --------------- | -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A page's `src`  | While the machine is built | The building stops, as for a bad snapshot. No machine arrives, and the debugger announces `machine:failed` with the reason. A `src` changed or taken away after that builds the machine again                         |
| A page's `src`  | While the machine runs     | The machine runs on. The device announces `medium:failed` with the reason, and it rises through the debugger to the page                                                                                              |
| A reader's file | Either                     | The device lets the file go, so that nothing is built from it again. It takes its `src` away and announces `medium:failed`. Refused while the machine is built, it stops nothing, and the machine is built without it |

[The machine](machine/index.en.md#events) sets out both events.
