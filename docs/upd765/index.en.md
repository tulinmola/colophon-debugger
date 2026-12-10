---
title: The µPD765A
description: The floppy disc controller — the handshake the processor polls, the command in flight, and the status registers it ends with.
order: 20
---

The chip that reads a disc has neither its interrupt line nor its DMA line wired on the machines it was fitted to. Everything it does, it does through one data register and a handshake the processor has to watch. `<colophon-upd765>` is that handshake, the command crossing it, and what the chip made of it. Every name here is the datasheet's, so the panel and the datasheet read in the same words.

![The µPD765A after a read that ended abnormal with EN. MSR &80 with RQM 1; ST0 &40; ST1 &80 with EN 1; ST2 &00. IC abnormal, US 0, Phase idle, Stage none, Moved 512/512, TC at a dot. C &00, H &00, R &C2, N &02. CMD 66 00 00 00 C2 02 C2 2A FF and RES 40 80 00 00 00 C2 02. SRT 12000 µs, HLT 4000 µs, HUT 32000 µs, ND 1, HEAD 1. ST0, ST1, EN, IC, Moved, R, N, CMD, RES and HEAD are written in amber.](upd765@2x.png)

```html
<colophon-upd765></colophon-upd765>
```

It has no attributes of its own.

A reading [that has changed](../panels/index.en.md#what-has-changed) is lit, so a command stepped through shows its bytes arrive and its findings change. Point at any name to be told what it means.

## The four status registers

Each is shown as its byte, with its bits beside it: `1` where a bit is set, `.` where it is clear.

| Register | What it is                                                                                                                | Bits                                                                                                                       |
| -------- | ------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `MSR`    | The main status register, the one the processor polls. The chip works it out from what it is doing, and keeps it nowhere. | `RQM` a byte wants moving, `DIO` which way, `EXM` an execution phase under way in non-DMA mode, `CB` a command in progress |
| `ST0`    | The last command's findings, held until the next command runs                                                             | `SE`, `EC`, `NR`, `HD`                                                                                                     |
| `ST1`    | The same                                                                                                                  | `EN`, `DE`, `OR`, `ND`, `NW`, `MA`                                                                                         |
| `ST2`    | The same                                                                                                                  | `CM`, `DD`, `WC`, `SH`, `SN`, `BC`, `MD`                                                                                   |

The low four bits of `MSR` are one per unit, and say which drives are seeking. They are not given names and are shown in the hex alone, because a seek is better watched as [a head moving](../drive/index.en.md).

`IC` and `US` are the parts of `ST0` that are not single bits, so they are shown with the readings below.

## Every read ends abnormal

Every read on a CPC ends with `IC` at `abnormal` and `EN` set in `ST1`, and that is not a fault.

Terminal count is a pin, and [these machines never raise it](../../emulator/cpc/discs.en.md#reading-and-writing). A read that reaches the last sector it was asked for therefore steps past it, finds the end of the cylinder, and stops. So `IC` reads `abnormal` and `ST1` shows `EN`.

That ending is what the operating system tests for. AMSDOS asks for one sector at a time, with `EOT` set to the sector it wants. It takes either a normal end, or an abnormal one carrying `EN`, as the answer it wanted.

## Where the command has got to

| Reading            | Read                                                                                                                                                                                                                 |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `IC`               | The interrupt code: how the last command ended. `normal`, `abnormal`, `invalid` or `ready changed`.                                                                                                                  |
| `US`               | Unit select: the unit the last command named.                                                                                                                                                                        |
| `Phase`            | Which of a command's three phases is under way: `command` while the processor writes the command bytes, `execution` while the chip executes, `result` while the processor reads the result. `idle` between commands. |
| `Stage`            | Where an execution phase has got to on the track, as [below](#the-stages).                                                                                                                                           |
| `Moved`            | The bytes that have crossed the data register, against how many the command means to move across it. That is not always what the field takes up on the track.                                                        |
| `TC`               | The terminal count pin. On this machine it is always `.`.                                                                                                                                                            |
| `C`, `H`, `R`, `N` | The identity registers, which keep whatever the last command left in them.                                                                                                                                           |
| `CMD`              | The command bytes the chip has taken: as far as the processor has got while it writes them, and the whole of the last command afterwards.                                                                            |
| `RES`              | The result bytes: every byte so far while the processor collects them, and the whole of the last result afterwards, since the chip keeps them until another command runs.                                            |

### The stages

| `Stage`              | The chip is                                                    |
| -------------------- | -------------------------------------------------------------- |
| `none`               | In no execution phase.                                         |
| `loading head`       | Waiting out the head load time, where the head was not loaded. |
| `waiting index`      | Waiting for the index, for a command that begins there.        |
| `finding identity`   | Watching for a sector's sync.                                  |
| `reading identity`   | Reading a sector's identity and its check.                     |
| `to data`            | Crossing the gap, the sync and the data address mark.          |
| `data`               | Moving the field, byte by byte.                                |
| `skipping`           | Letting a field and its check pass untouched.                  |
| `check`              | Reading the two check bytes after the field.                   |
| `format to identity` | Formatting: writing up to where an identity goes.              |
| `format identity`    | Formatting: taking C, H, R and N from the processor.           |
| `format field`       | Formatting: writing the field and the gap after it.            |
| `format ending`      | Formatting: the rest of the revolution, up to the index.       |

A command that seems stuck is usually at `finding identity`, over a track that does not hold what it was asked for.

## Specify

`SRT`, `HLT` and `HUT` are the step rate, head load and head unload times that Specify set. They are in microseconds, as the chip counts them at the 4MHz clock these machines gave it.

[The datasheet quotes every timing for an 8MHz clock](../../emulator/cpc/discs.en.md#the-controller), and each doubles at 4MHz. `SRT` shows it: AMSDOS programs a step rate the datasheet would read as 6ms, its own listing documents it as 12, and `SRT` reads `12000`.

`ND` is non-DMA mode, which these machines must use. `HEAD` is whether the head is loaded onto the disc.

## Editing

A register a program sets is a register a reader can set too, as on [the other chips](../crtc/index.en.md#editing).

- **Specify's settings can be edited:** `SRT`, `HLT`, `HUT` and `ND`, since Specify wrote all four. Each takes a value as [any value a reader can change](../panels/index.en.md#values-a-reader-can-change) does, and a click changes `ND` between `1` and `.`. A step rate halved is a seek at twice the speed.
- **Nothing else can be.** The status registers are the chip's own findings about a command that has already run. The phase and the stage are where a command has got to. A value put into any of them would claim something that did not happen, and the chip would go on from a place it never reached.

To make a read fail, arrange it on [the disc](../track/index.en.md#copy-protection). A sector there can carry a check that does not pass, and the chip finds it for itself.
