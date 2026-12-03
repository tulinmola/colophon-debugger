---
title: The sessions
description: Machines a reader sets out on the page itself, with the files they start from and the panels around them, kept in the browser they were made in.
order: 5
---

A page of panels is written by hand, and not every reader writes pages. A session is the same page set out without writing any: a machine, the files it starts from, and the panels a reader stands around it, kept so that the bench is as it was left when the reader comes back to it.

```html
<colophon-sessions></colophon-sessions>
```

`<colophon-sessions>` holds the page: the list of sessions while none is open, and the session once one is. The session itself is a `<colophon-session>`, holding one session named by its number in `session`.

## Making one

`New session` asks for a name, a machine and the files it starts from, and the platform carries the form: Escape or Cancel abandons it, Create commits it. A name must say something, so one made of nothing but spaces is refused. A CPC is asked for its [CRTC type](cpc.en.md) as well, and whether a disc interface is fitted: a 664 or a 6128 starts with the one in its case and a 464 without, and either can be changed.

The files are offered by where each one goes: the snapshot the machine starts from, a disc for each drive and a tape for the deck, and the symbol file [the debugger](debugger/index.en.md#the-names-a-program-was-written-with) reads. A session writes out [the hardware](hardware.en.md) its machine stands with — a deck on every machine, and a disc interface with its two drives on a CPC that has one fitted — so the drives are offered only while a disc interface is. The `×` beside a file empties it.

A session opens at once, with [the controls](debugger/controls.en.md) and [the monitor](debugger/monitor.en.md) and nothing else. Its name stands in the browser's tab and in its heading, beside the model and the files it starts from.

## It starts from its files

A session is where a machine begins, not where it was left. Each time it is opened the machine is built from its files exactly as a page builds one from its markup, so what it did last time is gone and what it will do this time can be done again. The [record](debugger/record.en.md) starts with it.

A file that cannot be read is named in red in the session's heading. A snapshot, a disc or a tape the machine refuses stops the building; a symbol file the debugger refuses leaves the panels without names.

## Its panels

`Add panel` lists every panel the machine can answer, in the order [the debugger](debugger/index.en.md) sets them out. One chosen joins the row of panels that have no spot of their own, below those that have one, and one may be added as many times as is useful — two memory panels told apart by their labels, say.

A panel is moved by its heading and closed from its menu, as on [any page](debugger/index.en.md#where-the-panels-stand), and the session keeps where it was left. A session is the markup a page written by hand would be: a panel that has a spot carries it in its own `left` and `top`, and one that has none is left to the row.

## What is kept

Everything is kept as it changes, with nothing to save:

- The panels, each on its spot, and every attribute each one observes. Those are the settings a panel writes back onto itself from its own options — a zoom, a label, the lines of a listing, where a dump stands — so a panel tuned by hand is kept as tuned.
- The machine's model, its CRTC type, whether a disc interface is fitted, and its volume.
- The [breakpoints](debugger/breakpoints.en.md), armed or not, except the marks that serve once. They are set before the machine first runs, so a mark its boot reaches stops it there.

What is not kept is the machine itself: its memory, its registers, the record of its recent past, and a disc or a tape put into it from [the drawers](debugger/disc.en.md) or [the tape panel](debugger/tape.en.md). A session starts from its files, and they are kept.

## Editing one

The pencil beside the name opens the same form again, and Save keeps what it holds. The name changes in place. The machine cannot be changed, but everything else can, and each change is taken as the hardware would take it:

- A CRTC type, a disc interface fitted or taken off, or a snapshot builds the machine again, once for all of them together, standing in the same panels.
- A disc or a tape goes into the running machine, or comes out of it, as a disc does, and the machine runs on.
- A symbol file is read again, the panels are built around the new names, and the machine runs on.
- Taking a disc interface off takes its drives and their discs with it.

Above its buttons the form says what saving would do to the machine that is running, and says it again as the form is changed: `The machine is built again with a disc interface. Drive A: games.dsk goes in.` Nothing is done until Save.

A file left as it was is kept as it was.

## Dropping a file on one

A file dropped on a session is never put in at once. The edit form opens with it where it would go — a snapshot to start from, a tape into the deck, names for the debugger, a disc into the first drive with nothing in it, or drive A if both hold one — and says what saving it would do, so the reader can change it or anything else, or turn it down. A disc dropped on a CPC with no disc interface has one fitted in the form beside it, since a disc wants a drive to go into, and saving builds the machine again with it. A file nothing in the machine takes is named in the heading, and nothing opens.

## Removing one

The `×` beside a session in the list removes it, once the browser has asked by name whether to and been answered yes. A removed session's number is never given to another, so an address kept for it shows the list instead.

## Where they are kept

In the browser's own storage for the page's origin — its scheme, host and port — and nowhere else: nothing about a session, its files least of all, leaves the browser. Another browser, another origin, or this one with its data cleared, keeps none.

A session is opened at the page's own address with `?session=` and its number after it, so it can be bookmarked or opened beside another. A browser that keeps no session by that number shows its list instead. A session open in two tabs at once is kept as whichever of them changed it last holds it, and neither sees what the other changed.

Each file reaches the page at a `blob:` URL made for it, which has no path to take a name from, so the file's name is written in the URL's fragment: `blob:…#abduction.sna`. That name is what the drawers show, and on a Spectrum it is what says [which format a snapshot is in](spectrum.en.md).

## The firmware

A session builds its machine as any page does, so the firmware is looked for in `/roms` at the root of the site, as [the CPC](cpc.en.md#the-firmware) and [the Spectrum](spectrum.en.md#the-firmware) set out.
