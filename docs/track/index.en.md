---
title: The track
description: The medium under the head — the sectors as they pass it, and the disagreements a protected disc is built out of.
order: 29
---

A disc is not a file, and the moment it matters that it is not is when a program is protected. `<colophon-track>` reads one track the way a head finds it: the sectors in the order they come round, what each announces about itself, and what is really recorded behind that announcement.

![Track 0/0 of a formatted disc: 9 sectors · 6250 bytes · gap &52 · filler &E5. Nine sectors, R &C1 to &C9, each on C &00 and H &00 with N &02, 512 bytes announced, recorded and in extent, one copy each, at 146 to 5394 bytes from the index, and nothing found. The row of &C9, under the head, is white, and the rest are dim.](track@2x.png)

```html
<colophon-track unit="0"></colophon-track>
```

| Attribute  | Default    | Read                                                                                              |
| ---------- | ---------- | ------------------------------------------------------------------------------------------------- |
| `unit`     | `0`        | The unit of the drive whose disc to read: `0` for drive A, `1` for drive B.                       |
| `cylinder` | the head's | Read one cylinder and stay on it while the head moves off it. Absent, the panel follows the head. |
| `side`     | the head's | The same for the side.                                                                            |
| `lines`    | `10`       | How many sectors are shown before the list scrolls.                                               |

## The summary line

Beside the heading are the cylinder and side being read, such as `0/0`. Watch them when the panel follows the head, and check them when it does not. Above the list is the track itself:

| Shown                                           | Read                                                                                                                                                                          |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `9 sectors · 6250 bytes · gap &52 · filler &E5` | How many sectors are on the track, how many bytes one revolution takes, and the gap and filler a formatter left.                                                              |
| `unformatted`                                   | A track that was never written.                                                                                                                                               |
| `recorded in a mode this head cannot decode`    | A track recorded at a rate or in a mode these controllers cannot decode. It is not the same as unformatted: it keeps its room on the disc, and holds nothing a head can find. |
| `no disc`                                       | The drive is empty.                                                                                                                                                           |

## The columns

The list is the order in which the sectors pass under the head. `R` does not identify a sector, because a track may announce the same number twice, so `at` is what fixes each one in place.

| Column  | Read                                                                                                                                             |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `C`     | The cylinder this sector claims to sit on, which may not be the one it is on.                                                                    |
| `H`     | The head it claims to be under.                                                                                                                  |
| `R`     | Its own number.                                                                                                                                  |
| `N`     | Its size code: 128 << N bytes, and 32K from eight up, [which is how the chip itself counts](../../emulator/cpc/discs.en.md#the-two-dsk-layouts). |
| `ann`   | What `N` announces, in bytes.                                                                                                                    |
| `rec`   | What one reading of it actually holds.                                                                                                           |
| `ext`   | What its data field occupies on the track, which is the length it was written with.                                                              |
| `cop`   | Readings stored back to back. Above one where the field was found to be unstable.                                                                |
| `at`    | Where its sync begins, in bytes from the index.                                                                                                  |
| `found` | What reading the disc found, as [below](#what-reading-it-found).                                                                                 |

The sector under the head is written in white, and the rest of the track is dim. A sector holds the head from its own sync until the next one's, so the gap after a sector belongs to it. The last sector holds the head across the index until the first one's sync comes round again. So exactly one sector is white at every byte of a revolution.

Only a head on this very track has a byte under it. A panel pinned to a cylinder the head has left shows every sector dim.

## What reading it found

`found` is what a reading of the disc discovered. A sector on a sound disc shows nothing there. It is written in white, because it is the disc's own word about itself and not the debugger's working, as [the colours](../panels/index.en.md#the-colours) set out.

| Shown    | Read                                           |
| -------- | ---------------------------------------------- |
| `DEL`    | A deleted data address mark, not a normal one. |
| `IDCRC`  | The identity field failed its own check.       |
| `CRC`    | The data field failed its check.               |
| `NODATA` | An identity with nothing recorded behind it.   |

These are the disc's own terms, not a controller's. An image records the status bytes some controller once reported, and [the emulator translates them back into the findings behind them](../../emulator/cpc/discs.en.md#the-two-dsk-layouts). So nothing here has to be read with a datasheet open. What the controller then makes of them is shown by [the µPD765A](../upd765/index.en.md).

## Copy protection

A protected disc is built out of sectors whose columns disagree:

- **`ann` 512 and `rec` 256.** The sector announces more than it holds.
- **`cop` above one.** The sector reads differently on each revolution. A loader that reads it twice and compares the readings tells the disc from a copy, which reads the same each time.
- **`NODATA`.** An identity with nothing behind it at all.
- **`CRC`.** A field recorded wrong on purpose.
- **`ext` longer than `rec`.** The sector has room on the track that no reading of it fills. A controller told to read past the end of a sector reads whatever comes next: the check bytes, the gap, the next sector's sync. Some protections look for exactly that.

None of these disagreements is corrected anywhere between the image and this panel, because correcting them is what would break the disc.
