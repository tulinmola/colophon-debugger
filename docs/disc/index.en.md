---
title: The discs
description: The two drawers the machine has, what goes into them, and what comes back out again.
order: 27
---

A disc is the one part of this machine a reader puts there. The processor, the memory and the picture are the machine being itself. A disc comes from outside it, and leaves the way it came in, changed by whatever ran off it. `<colophon-disc>` is the discs panel, with a drawer for each drive: drive A, the machine's own, and drive B, a second, two-headed drive. It shows what is in each, and puts a disc in, takes it out, or writes it back to a file.

![The drawers. Drive A holds game.dsk, 1×1, with its write-protect tab at a dot and its +, ↓ and × enabled. Drive B is empty, and only its + is enabled; its ↓ and × are dim.](disc@2x.png)

```html
<colophon-disc></colophon-disc>
```

It has no attributes of its own.

## The drawers

Each drawer is one row: the drive's letter, the disc's name and size, its tab, and three controls.

| Shown     | Read                                                                                                                                                                  |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The name  | The file the disc was read from. An image carries no name of its own, so the name is the debugger's.                                                                  |
| `40×1`    | The disc's size: cylinders across, sides deep.                                                                                                                        |
| `written` | After the size, once the image no longer matches what went in. It says a write landed, not that anything was saved. It stays once it has appeared, a rewind included. |
| The tab   | The write-protect tab. `1` is over, and nothing the machine does can write to the disc; `.` is not. Click it to change it.                                            |
| `+`       | Opens a file picker for a `.dsk` image, and puts the image in that drive.                                                                                             |
| `↓`       | Writes the disc out and hands it to the browser to save.                                                                                                              |
| `×`       | Takes the disc out.                                                                                                                                                   |

The tab, `↓` and `×` are disabled while the drawer is empty, because there is nothing there to protect, write or take.

## Putting a disc in

`+` gives the chosen file to [the drive's element](../hardware.en.md), whose `src` names it from then on. That is how [a session](../sessions/index.en.md) keeps it there. `×` takes the disc out, and the drive's `src` with it.

A disc goes in as soon as it has been read, and the machine keeps running. The operating system finds a disc where a moment ago it found none. It says so on the next thing it is asked, once [the drive is ready](../drive/index.en.md#the-lines) with it.

A rewind puts the head back and leaves the disc's bytes as they are, because [the disc is not in the record](../record.en.md#what-it-cannot-answer).

## When a disc is refused

[The emulator proves every offset lies inside the image before reading it](../../emulator/limits/cpc.en.md#the-image). A defect that would make the rest unsafe refuses the whole image, rather than handing back half a disc that looks whole.

The refusal is printed under the drawers, [in red](../panels/index.en.md#the-colours), in the emulator's words, such as `a sector's data runs past the end of the image` or `the image does not begin like a disc image`.

- **A refused disc leaves its drawer empty.** The new image is read into the bytes the disc already in that drive was read from, so that disc cannot survive it.
- **An image larger than a megabyte is refused before any of it is written.** A megabyte is five times what a CPC's own discs need, and enough for the extended images of protected ones. The limit is the debugger's own, not the machine's.
- **A disc a page's `src` names, or one put in from the drawers,** is refused as [the hardware](../hardware.en.md#when-an-image-is-refused) sets out.

## Writing a disc back

`↓` writes the disc as it is now, [in the extended layout and always with the sector positions](../../emulator/cpc/discs.en.md#writing-and-formatting). An image written here and read again is the same disc to the byte. `↓` is offered whether or not anything was written, because a disc that was only read is still worth keeping.

Two kinds of disc cannot be written out. Each says so under the drawers instead of writing a broken image:

- a disc holding a track the format has no way to record;
- a disc needing more room than a megabyte.

## Without a disc interface

A machine has a disc interface wherever [the page fits one](../hardware.en.md#the-elements), whatever its model.

A machine with none has no drawers to offer. A disc in one of its drives would not turn: the motor is switched by the disc interface's motor latch, not by the controller, so without the interface nothing could start it. The panel offers the interface instead. `Fit one` writes it into the debugger with its two drives, and the machine is built again with AMSDOS.
