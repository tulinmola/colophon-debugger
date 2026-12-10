---
title: The sessions
description: Machines a reader sets out on the page itself, with the files they hold and the panels around them, kept in the browser they were made in.
order: 5
---

A page of panels is written by hand, and not every reader writes pages. A session is the same page set out without writing any: a machine, the files it holds, and the panels a reader stands around it, kept so that the bench is as it was left when the reader comes back to it.

```html
<colophon-sessions></colophon-sessions>
```

`<colophon-sessions>` holds the page: the list of sessions while none is open, and the session once one is. The session itself is a `<colophon-session>`, holding one session named by its number in `session`.

## Making one

A session is made by choosing its machine. The list opens on the five models, each with its memory and whether a disc drive came in its case, and the one chosen opens at once as a new session named after it. It stands with what its model has in its case — [a deck](hardware.en.md) on every machine, and on a 664 or a 6128 a disc interface with its two drives — and with [the controls](debugger/controls.en.md) and [the monitor](debugger/monitor.en.md) and nothing else. The machine cannot be changed afterwards; another machine is another session.

Nothing is asked for first. What the machine is to hold is given to it afterwards, where the machine itself takes it.

## Where each file goes

Each file goes in through the part of the machine that takes it:

| File            | Goes in through                                                                                         | And then                                                   |
| --------------- | ------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| A snapshot      | the machine's menu, in the heading                                                                      | the machine is built again from it                         |
| A disc          | the `+` of a drawer in [the discs panel](debugger/disc.en.md)                                           | it goes into that drive while the machine runs             |
| A tape          | the `+` of [the tape panel](debugger/tape.en.md)                                                        | it goes into the deck while the machine runs               |
| A file of names | `Read names from a file…` in [the symbols panel](debugger/symbols.en.md#reading-another-file)'s options | the names are read again, and the panels built around them |

A drawer and the deck put what they are given into [the hardware](hardware.en.md) the session stands, so what a drive holds is what the session keeps. A discs panel on a CPC with no disc interface offers one in place of its drawers, and fitting it builds the machine again with AMSDOS and its two drives.

## The machine's menu

The model in the heading, with what the machine starts from beside it, opens the machine's menu:

- `Reset` builds the machine again from the files it holds, as it was first built.
- Under `Starts from`, the machine's own firmware, the snapshot it starts from now if it has one, and `A snapshot…`, which opens the reader's file picker.
- On a CPC, the [CRTC type](cpc.en.md) the machine is built with, each named by its part.
- On a CPC, the disc interface, fitted or taken off. Taking it off takes its drives and their discs with it.

Each of these builds the machine again, standing in the same panels, and the menu says so under them: what the machine did since it started is lost, [its record](debugger/record.en.md) with it. Choosing what is already ticked changes nothing. The menu is read with the keys as [every list of actions](debugger/index.en.md#the-right-button) is.

## Dropping files on one

Anything may be dropped anywhere on the list or on a session, and nothing is put in until a dialog has said what will happen and the reader has agreed to it. Files dropped while the dialog stands are not taken, so what it says stays true.

A [session's page](#a-session-as-a-page) dropped alone makes a new session wherever it lands.

A `.zip` is opened and its files taken one by one, wherever in it they stand. Only the two ways a zip is ordinarily packed are read, stored and deflated; a file packed any other way, locked with a password or damaged is named in the dialog and left out, and the rest of the zip goes on. A zip whose list of what it holds is damaged, or one written as ZIP64, is named and left out whole, and so is anything dropped that cannot be read at all, such as a folder. The `__MACOSX` folder and the `._` files a Mac's archiver leaves beside the files it was given are passed over.

The dialog lists every file with where it goes, and each can be sent elsewhere or left out. A file goes where the machine takes it: a snapshot to start from, a tape into the deck, names for the debugger, a disc into the first drive with nothing in it, or drive A if both hold one. One the machine has no place for is named and left out, and so is one nothing in either machine reads.

Dropped on a session, the dialog says what the machine will do — `The machine is built again with a disc interface fitted: what it did since it started is lost, its record with it. games.dsk goes into drive A. The Discs panel joins the bench.` — and its button says it again: `Build it again`, or `Put it in` where the machine runs on. A disc dropped on a CPC with no disc interface brings one with it, since a disc wants a drive to go into. A snapshot goes only into the machine it is a snapshot of, whatever it is named. A panel that shows what goes in joins the bench if none stands there yet. Where nothing goes into this machine but something would go into the other, the dialog offers a new session for that one instead.

Dropped on the list, the files make a new session, and the dialog asks which machine it is to be, answering for the files where they agree. A `.dsk` is a disc and only the CPC takes discs; a `.z80`, an `.szx` and a `.tap` are only the Spectrum's. Both machines name their snapshots `.sna`, and only the CPC's says whose it is, by [opening with `MV - SNA`](https://www.cpcwiki.eu/index.php/Format:SNA_snapshot_file_format), so an `.sna` that does not is the Spectrum's. A `.tzx` is read by both, and a `.cdt` is a `.tzx` under the CPC's name, which the Spectrum's deck takes too, so files that say no more than that wait for the reader to choose. The session is named after the zip the files came in, or else after the first file that goes in, or else after its machine, unless the reader names it.

## Its panels

`Add panel` lists every panel the machine can answer, grouped by what they show, and marks those already standing on the bench. One chosen joins the row of panels that have no spot of their own, below those that have one, and one may be added as many times as is useful — two memory panels told apart by their labels, say.

A panel is moved by its heading and closed from its menu, as on [any page](debugger/index.en.md#where-the-panels-stand), and the session keeps where it was left. A session is the markup a page written by hand would be: a panel that has a spot carries it in its own `left` and `top`, and one that has none is left to the row.

## What is kept

Everything is kept as it changes, with nothing to save:

- The panels, each on its spot, and every attribute each one observes. Those are the settings a panel writes back onto itself from its own options — a zoom, a label, the lines of a listing, where a dump stands — so a panel tuned by hand is kept as tuned.
- The machine's model, its CRTC type, whether a disc interface is fitted, and its volume.
- What the machine holds: the snapshot it starts from, the disc in each drive, the tape in the deck, and the file the debugger's names were read from. A disc stays in its drive as it would in the machine's own, so a disc swapped for the second of a game is the one the session opens with next time.
- The [breakpoints](debugger/breakpoints.en.md), armed or not, except the marks that serve once. They are set before the machine first runs, so a mark its boot reaches stops it there.

## It starts from its files

What is not kept is the machine itself: its memory, its registers, the record of its recent past. Each time a session is opened the machine is built from its files exactly as a page builds one from its markup, so what it did last time is gone and what it will do this time can be done again. The [record](debugger/record.en.md) starts with it.

A file that cannot be read is named in red in the session's heading, until the machine is next built. A snapshot the machine refuses stops the building, and the machine's menu or a snapshot dropped in its place builds it again. A disc or a tape the machine refuses is let go and not kept, so its drive or the deck stands empty: refused while the machine is built, the machine is built without it, and refused while it runs, the machine runs on. A file of names the debugger refuses is not kept either, and the panels go on without names.

## Naming, duplicating and deleting

The name stands in the heading and is changed where it stands; one made of nothing but spaces is refused, and `Escape` puts back the name it had. It is in the browser's tab too. A session made under a name another already has is given a number after it, `CPC6128 (2)`, and a duplicate is named after its original, `Abduction copy`.

The list names each session with its machine, what it holds and when it was last opened, the most recent first, and the dots at the end of its row rename it, duplicate it with everything it holds, [export it as a page](#a-session-as-a-page), or delete it. A duplicate has not been opened yet, so it stands under its original's date until it is. A session deleted is gone at once, and for eight seconds the list offers to bring it back as it was, under its own number. A removed session's number is never given to another, so an address kept for it shows the list instead.

## A session as a page

A session can leave the browser as a page. `Export as a page`, at the end of a session's heading or among the dots at the end of its row in the list, writes it out as one `.html` file named after it: the page [any reader could write](index.en.md#carrying-it-into-a-page), with the session's name for its title, its machine and that machine's hardware, its panels on their spots with the settings each keeps, and every file the machine holds written inside it as a `data:` URL with its name after the `#`. Its stylesheet and module come from jsDelivr at the version that wrote it — the one the list names at its foot, linked to that release's notes — so the page goes on being read by the debugger that made it whatever releases come after.

Opened straight from wherever it was saved, it needs no server, only the network: for the debugger, and for the firmware, which is never written into it and is fetched, checked and kept as [any page's is](#the-firmware). The breakpoints are not written into it. Whatever the session holds goes with the page to whoever it is given to.

A page dropped anywhere on the list or on a session makes a new session from it, once the dialog has listed its files and where each goes; each can still be left out. The session takes its machine, that machine's hardware and its panels as they stand in the page, and its name from the page's title, or from the file's where it has no title, unless the reader names it. A file the page only names, as a page written by hand names a disc beside it, is named in the dialog and left out. A page is opened only when it is dropped alone, and one made by a newer debugger than this one is refused by the version its module names; one made by this debugger or an earlier one is read as it stands. A page written by hand is read the same way, so long as a `<colophon-debugger>` stands in it and its machine is one this debugger builds.

## Where they are kept

In the browser's own storage for the page's origin — its scheme, host and port — and nowhere else: nothing about a session, its files least of all, leaves the browser unless the reader [exports it as a page](#a-session-as-a-page). Another browser, another origin, or this one with its data cleared, keeps none.

A session is opened at the page's own address with `?session=` and its number after it, so it can be bookmarked or opened beside another. A browser that keeps no session by that number shows its list instead. A session open in two tabs at once is kept as whichever of them changed it last holds it, and neither sees what the other changed.

Each file reaches the page at a `blob:` URL made for it, which has no path to take a name from, so the file's name is written in the URL's fragment: `blob:…#abduction.sna`. That name is what the drawers show, and on a Spectrum it is what says [which format a snapshot is in](spectrum.en.md).

## The firmware

A session builds its machine as any page does, so its firmware is fetched, checked and kept as [the CPC](cpc.en.md#the-firmware) and [the Spectrum](spectrum.en.md#the-firmware) set out.
