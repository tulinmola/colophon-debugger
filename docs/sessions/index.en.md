---
title: The sessions
description: Machines a reader sets out on the page itself, with the files they hold and the panels around them, kept in the browser they were made in.
order: 1
---

A page of panels is written by hand, and not every reader writes pages. A session is the same page set out without writing any: a machine, the files it holds, and the panels a reader places around it. Those panels, as they are set out, are the session's bench. It is kept, so that the bench is as it was left when the reader comes back to it.

![The sessions list. Under A new one, five machines: CPC464 64K, CPC664 64K · disc drive, CPC6128 128K · disc drive, ZX Spectrum 48K 48K and ZX Spectrum +2 128K. Below them, two sessions kept, the most recent first: Abduction, a CPC6128 holding abduction.sna and abduction.noi, opened Today, 10:45 AM, and ZX Spectrum 48K, a ZX Spectrum 48K holding its firmware, opened Today, 10:30 AM.](list@2x.png)

```html
<colophon-sessions></colophon-sessions>
```

`<colophon-sessions>` holds the page. It shows the list of sessions while none is open, and the session once one is. The session itself is a `<colophon-session>`.

| Attribute | On                   | Read                               |
| --------- | -------------------- | ---------------------------------- |
| `session` | `<colophon-session>` | The number of the session it holds |

## Making one

A session is made by choosing its machine. The list opens on the five models, each with its memory and whether a disc drive came in its case. The one chosen opens at once as a new session named after it.

A new session starts with what its model has in its case, and two panels:

- [a deck](../hardware.en.md), on every machine;
- a disc interface with its two drives, on a 664 or a 6128;
- [the controls](../controls/index.en.md) and [the monitor](../monitor/index.en.md), and no other panel.

The machine cannot be changed afterwards. Another machine is another session.

Nothing is asked for first. What the machine is to hold is given to it afterwards, where the machine itself takes it.

## Where each file goes

Each file goes in through the part of the machine that takes it:

| File            | Goes in through                                                                                         | And then                                                       |
| --------------- | ------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| A snapshot      | The machine menu, in the heading                                                                        | The machine is built again from it                             |
| A disc          | The `+` of a drawer in [the discs panel](../disc/index.en.md)                                           | It goes into that drive while the machine runs                 |
| A tape          | The `+` of [the tape panel](../tape/index.en.md)                                                        | It goes into the deck while the machine runs                   |
| A file of names | `Read names from a file…` in [the symbols panel](../symbols/index.en.md#reading-another-file)'s options | The names are read again, and the panels are built around them |

A drawer and the deck put what they are given into [the session's hardware](../hardware.en.md). So what a drive holds is what the session keeps.

On a CPC with no disc interface, the discs panel offers one, as [the hardware](../hardware.en.md#changing-the-hardware) sets out.

## The machine menu

The heading names the model, with what the machine starts from beside it, such as `from its firmware`. Pressing the model opens the machine menu:

| Item          | What it does                                                                                                                              |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `Reset`       | Builds the machine again from the files it holds, as it was first built                                                                   |
| `Starts from` | `Its firmware`, the snapshot it starts from now if it has one, and `A snapshot…`, which opens the reader's file picker                    |
| `CRTC`        | On a CPC, the [CRTC type](../cpc.en.md#the-crtc-type) the machine is built with, from `Type 0` to `Type 4`, each named by its part        |
| `Fitted`      | On a CPC, `Disc interface`, ticked while one is fitted. Choosing it fits one, or takes the fitted one off with its drives and their discs |

Each of these builds the machine again, in the same panels, and the menu says so under them. What the machine did since it started is lost, and [its record](../record.en.md) with it. Choosing the start or the CRTC type already ticked changes nothing.

The menu is read with the keys, as [every list of actions](../panels/index.en.md#the-right-button) is.

## Dropping files

Anything may be dropped anywhere on the list or on a session. Nothing is put in until a dialog has said what will happen and the reader has agreed to it.

![The dialog a dropped abduction.zip opens, headed A new session from what you dropped. Under Machine, CPC6128 is chosen and holds the focus among CPC464, CPC664, ZX Spectrum 48K and ZX Spectrum +2. Beneath: abduction.sna begins “MV - SNA”, as the Amstrad CPC’s snapshots do. The name field suggests Abduction. The snapshot abduction.sna, from abduction.zip, is set to Start from it, and the names abduction.noi to Read its names. The plan reads: Creates a CPC6128 session named “Abduction”, which starts from abduction.sna. The names are read from abduction.noi. The Symbols panel joins the bench. Cancel and Create session are below.](drop@2x.png)

The dialog lists every file with where it goes, and each can be sent elsewhere or left out. A file goes where the machine takes it:

- **A snapshot** is what the machine starts from.
- **A tape** goes into the deck.
- **A file of names** is read by the debugger.
- **A disc** goes into the first drive with nothing in it, or into drive A if both hold one.

A file the machine has no place for is named and left out, and so is one nothing in either machine reads.

### Dropped on the list

Dropped on the list, the files make a new session. The dialog asks which machine it is to be, and answers for the files where they agree: the CPC6128 for a CPC's files, the ZX Spectrum 48K for a Spectrum's. It names the file that decided, and opens with the focus on the machine it chose. Where the files do not agree, they wait for the reader to choose.

| File                   | Machine                                                                                                                                                                                                             |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.dsk`                 | The CPC, since only the CPC takes discs                                                                                                                                                                             |
| `.z80`, `.szx`, `.tap` | The Spectrum                                                                                                                                                                                                        |
| `.sna`                 | The CPC if it opens with [`MV - SNA`](https://www.cpcwiki.eu/index.php/Format:SNA_snapshot_file_format), and otherwise the Spectrum. Both machines name their snapshots `.sna`, and only the CPC's says whose it is |
| `.tzx`, `.cdt`         | Either, so the reader chooses. Both read a `.tzx`, and a `.cdt` is a `.tzx` under the CPC's name, which the Spectrum's deck takes too                                                                               |

The dialog suggests a name, which the reader may change. It is taken from the first of these that applies:

1. the zip the files came in;
2. the first file that goes in;
3. the machine.

### Dropped on a session

Dropped on a session, the dialog says what the machine will do:

```
The machine is built again with a disc interface fitted: what it did since it started is lost, its record with it. games.dsk goes into drive A. The Discs panel joins the bench.
```

Its button says it again:

| The machine                                                     | The button            |
| --------------------------------------------------------------- | --------------------- |
| Is built again, from a snapshot or with a disc interface fitted | `Build it again`      |
| Runs on, and one file goes in                                   | `Put it in`           |
| Runs on, and several go in                                      | `Put them in`         |
| Takes nothing                                                   | `Put it in`, disabled |

- **A disc dropped on a CPC with no disc interface** brings one with it, since a disc wants a drive to go into.
- **A snapshot goes only into the machine it is a snapshot of,** whatever it is named.
- **A panel that shows what goes in joins the bench,** if none is there yet.
- **Where nothing goes into this machine** but something would go into the other, the dialog offers a new session for that one instead.
- **A [session's page](#dropping-a-page) dropped alone** makes a new session, and nothing goes into this one.

### A zip

A `.zip` is opened and its files taken one by one, from whichever of its folders they are in. Only the two ways a zip is ordinarily packed are read: stored and deflated.

- **A file packed any other way,** locked with a password, or damaged is named in the dialog and left out. The rest of the zip goes on.
- **A zip whose list of what it holds is damaged,** or one written as ZIP64, is named and left out whole.
- **The `__MACOSX` folder and the `._` files** a Mac's archiver leaves beside the files it was given are passed over.

Anything dropped that cannot be read at all, such as a folder, is named and left out.

### While the dialog is open

Files dropped while the dialog is open are not taken, so what it says stays true.

## Adding panels

`Add panel` lists every panel the machine can answer, grouped by what they show. It shows `open` beside a panel already on the bench, or `2 open` where there are two. A panel may be added as many times as is useful, such as two memory panels told apart by their `label`.

A panel chosen is placed, moved and closed as on [any page](../page/index.en.md#placing-the-panels).

## What a session keeps

Everything is kept as it changes, with nothing to save:

- **The panels,** each on its spot, with every attribute each one observes. Those are the settings a panel [writes back onto itself](../panels/index.en.md#the-heading-and-its-options) from its own options, such as a zoom, a label, the lines of a listing or the address a dump begins at. So a panel tuned by hand is kept as tuned.
- **The machine:** its model, its CRTC type, whether a disc interface is fitted, and its volume.
- **What the machine holds:** the snapshot it starts from, the disc in each drive, the tape in the deck, and the file the names were read from. A disc stays in its drive as it would in the machine's own. So a disc swapped for a game's second disc is the one the session opens with next time.
- **The [breakpoints](../breakpoints/index.en.md),** armed or not, except those that serve once. They are set before the machine first runs, so a breakpoint its boot reaches stops it there.

## Opening a session

The machine itself is not kept: its memory, its registers, the record of its recent past. Each time a session is opened, the machine is built from its files exactly as a page builds one from its markup. So what it did last time is gone, and what it will do this time can be done again. [The record](../record.en.md) starts with it.

A file that cannot be read is named in red in the session's heading. The name stays until the machine is next built, or until files dropped on the session are put in.

- **A snapshot the machine refuses** stops the building. The machine menu, or a snapshot dropped in its place, builds it again.
- **A disc or a tape the machine refuses** is let go and not kept, as [the hardware](../hardware.en.md#when-an-image-is-refused) sets out.
- **A file of names the debugger refuses** is not kept either, and the panels go on without names.

## Naming a session

The name is in the heading and is changed there. A name of nothing but spaces is refused, and `Escape` puts back the name it had. The name is the browser tab's title too.

A session made under a name another already has is given a number after it, `CPC6128 (2)`. A duplicate is named after its original, `Abduction copy`.

## The list of sessions

The list names each session with its machine, what it holds and when it was last opened, the most recent first. A session holding no file is listed as holding `its firmware`. The dots at the end of its row offer four actions:

- **`Rename`** changes its name in the row.
- **`Duplicate`** makes a copy with everything it holds. A duplicate has not been opened yet, so it is listed under its original's date until it is.
- **`Export as a page`** writes it out as [a page](#a-session-as-a-page).
- **`Delete`** removes it at once. For eight seconds the list offers to bring it back as it was, under its own number.

A deleted session's number is never given to another, so an address kept for it shows the list instead.

## A session as a page

A session can leave the browser as a page. `Export as a page` writes it out as one `.html` file named after it. It is at the end of a session's heading, and among the dots at the end of its row in the list.

The file is the page [any reader could write](../page/index.en.md#a-whole-page). It holds:

- the session's name, as its title;
- its machine and that machine's hardware;
- its panels on their spots, with the settings each keeps;
- every file the machine holds, written inside it as a `data:` URL with its name after the `#`.

Its stylesheet and module come from jsDelivr at the version that wrote it. That is the version the list names at its foot, linked to that release's notes. So the page goes on being read by the debugger that made it, whatever releases come after.

Opened straight from wherever it was saved, the page needs no server, only the network. The network brings the debugger and the firmware. The firmware is never written into the page, and is fetched as [any page's is](../machine/index.en.md#the-firmware). The breakpoints are not written into it either. Whatever the session holds goes with the page to whoever it is given to.

### Dropping a page

A page dropped anywhere on the list or on a session makes a new session from it. The dialog first lists its files and where each goes, and each can still be left out. The session takes its machine, that machine's hardware and its panels as the page places them.

The dialog suggests a name, which the reader may change. It is taken from the first of these that applies:

1. the page's title;
2. the page's file name.

- **A file the page only names,** as a page written by hand names a disc beside it, is named in the dialog and left out.
- **A page is opened only when it is dropped alone.** Dropped among other files, it is named and left out.
- **A page made by a newer debugger than this one is refused,** by the version its module names. One made by this debugger or an earlier one is read as it is.
- **A page written by hand is read the same way,** so long as a `<colophon-debugger>` is in it and its machine is one this debugger builds.

## Where sessions are kept

Sessions are kept in the browser's own storage for the page's origin, which is its scheme, host and port, and nowhere else. Nothing about a session leaves the browser, its files least of all, unless the reader [exports it as a page](#a-session-as-a-page). Another browser, another origin, or this one with its data cleared keeps none.

A session is opened at the page's own address with `?session=` and its number after it. So it can be bookmarked, or opened beside another. A browser that keeps no session by that number shows its list instead.

A session open in two tabs at once is kept as the tab that changed it last holds it. Neither tab sees what the other changed.

Each file reaches the page at a `blob:` URL made for it, with its name in the fragment as [the hardware](../hardware.en.md#the-elements) sets out.
