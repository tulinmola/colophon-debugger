---
title: The debugger
description: The debugger that reads a running CPC or Spectrum, the two ways to set one out, and the panels it is made of.
---

A colophon is written to be read, and a machine is meant to be watched. The debugger puts the emulator on a page, so that the account of a game and the game itself can be held against each other. It runs a CPC or a Spectrum at the speed the hardware ran, stops it between instructions, and shows what it holds.

![Abduction stopped on a CPC 6128 at the start of _game_step: the controls, the monitor showing the game, the Z80's registers, a disassembly under the game's own names, the memory overview with what the processor has just written, read and executed, the profile of the game's loop, and the symbols with _game_step highlighted.](bench@2x.png)

## Two ways in

- **[The sessions](sessions/index.en.md)** need no code. Choose a machine, drop a snapshot, a disc or a tape on it, and add the panels a reader wants. The browser keeps the session as it was left.
- **[A page of panels](page/index.en.md)** is HTML a page's author writes. It loads two files from a CDN and arranges the elements under them. Start from [an example](examples/index.en.md) and cut it down.

Both build the same machine and the same panels. A session can be exported as a page, and a page can be dropped on the sessions to become one.

## How it is put together

One element, `<colophon-debugger>`, builds the machine and holds it. Everything else is placed inside it:

```html
<colophon-debugger machine="cpc6128" snapshot="game.sna">
  <colophon-controls></colophon-controls>
  <colophon-monitor zoom="1.5"></colophon-monitor>
  <colophon-z80></colophon-z80>
</colophon-debugger>
```

Without a `snapshot`, the debugger boots the machine to BASIC, or to its menu on a Spectrum +2.

| Part         | What it is                                                                | Pages                                                                                    |
| ------------ | ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| The machine  | `<colophon-debugger>` and its `machine` attribute                         | [The machine](machine/index.en.md), [the CPC](cpc.en.md), [the Spectrum](spectrum.en.md) |
| The hardware | Disc interfaces, drives and decks, and what is put into them              | [The hardware](hardware.en.md)                                                           |
| The panels   | One element for each part of the machine a reader watches                 | [What every panel does](panels/index.en.md), and the tables below                        |
| The record   | The last two and a half seconds of the machine, kept so it can be rewound | [The record](record.en.md)                                                               |

A panel knows only its own chip, so the same panel watches either machine. A panel placed in a machine without its chip is the page's error, and fails.

## The panels

The panels fall into the six groups that `Add panel` lists in a session.

### Picture and sound

| Panel                          | Element                 | Machines | What it reads                                         |
| ------------------------------ | ----------------------- | -------- | ----------------------------------------------------- |
| [Monitor](monitor/index.en.md) | `<colophon-monitor>`    | Both     | The picture as the monitor showed it, borders and all |
| [Screen](screen/index.en.md)   | `<colophon-cpc-screen>` | CPC      | Any region of memory read as a screen                 |
| [Volume](volume/index.en.md)   | `<colophon-volume>`     | Both     | The machine's volume, and a meter for each channel    |

### Running

| Panel                                  | Element                  | Machines | What it reads                                                                      |
| -------------------------------------- | ------------------------ | -------- | ---------------------------------------------------------------------------------- |
| [Controls](controls/index.en.md)       | `<colophon-controls>`    | Both     | Run, stop, and step either way by an instruction, a scanline, a row or a frame     |
| [Breakpoints](breakpoints/index.en.md) | `<colophon-breakpoints>` | Both     | The breakpoints the machine stops itself on                                        |
| [Profile](profile/index.en.md)         | `<colophon-profile>`     | Both     | The recent past cut into passes of the program's loop, and the routines inside one |

### Chips

| Panel                                | Element                 | Machines | What it reads                                          |
| ------------------------------------ | ----------------------- | -------- | ------------------------------------------------------ |
| [Z80](z80/index.en.md)               | `<colophon-z80>`        | Both     | The processor's registers, flags and interrupt state   |
| [CRTC](crtc/index.en.md)             | `<colophon-crtc>`       | CPC      | The 6845's counters and registers                      |
| [Gate Array](gate-array/index.en.md) | `<colophon-gate-array>` | CPC      | The inks, the mode, the ROMs and the interrupt counter |
| [ULA](ula/index.en.md)               | `<colophon-ula>`        | Spectrum | The frame's clock, the beam and the border             |
| [µPD765A](upd765/index.en.md)        | `<colophon-upd765>`     | CPC      | The disc controller's status, command and result       |

### Code and memory

| Panel                                          | Element                      | Machines | What it reads                                                             |
| ---------------------------------------------- | ---------------------------- | -------- | ------------------------------------------------------------------------- |
| [Disassembly](disassembly/index.en.md)         | `<colophon-disassembly>`     | Both     | Bytes read back as instructions, and stepping over, into and out of calls |
| [Memory](memory/index.en.md)                   | `<colophon-memory>`          | Both     | The bytes, as the processor sees them or as the banks hold them           |
| [Memory overview](memory-overview/index.en.md) | `<colophon-memory-overview>` | Both     | All of memory at once, and what was just written, read and executed       |
| [Symbols](symbols/index.en.md)                 | `<colophon-symbols>`         | Both     | The names the program was written with                                    |

### Input

| Panel                            | Element                   | Machines | What it reads                          |
| -------------------------------- | ------------------------- | -------- | -------------------------------------- |
| [Keyboard](keyboard/index.en.md) | `<colophon-keyboard>`     | Both     | The key matrix as the machine reads it |
| [Joystick](joystick/index.en.md) | `<colophon-cpc-joystick>` | CPC      | Joystick 0, drawn for a touch screen   |

### Media

| Panel                      | Element            | Machines | What it reads                                        |
| -------------------------- | ------------------ | -------- | ---------------------------------------------------- |
| [Discs](disc/index.en.md)  | `<colophon-disc>`  | CPC      | The two drives' drawers: a disc in, out, or saved    |
| [Drive](drive/index.en.md) | `<colophon-drive>` | CPC      | The motor, the head and the lines a controller reads |
| [Track](track/index.en.md) | `<colophon-track>` | CPC      | The sectors on the track under the head              |
| [Tape](tape/index.en.md)   | `<colophon-tape>`  | Both     | The deck: a tape in or out, and the reel             |

The panels in Media show the hardware but are not the hardware. `<colophon-disc-drive>` is a drive connected to the machine, and `<colophon-drive>` is the panel that shows one. Likewise `<colophon-deck>` is the deck, and `<colophon-tape>` is its panel. [The hardware](hardware.en.md) sets out the first kind.
