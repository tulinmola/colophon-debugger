---
title: The CPC
description: The three Amstrad CPCs the debugger builds, their CRTC types, keyboard, joysticks, discs, tapes, sound and firmware.
order: 5
---

Amstrad's CPC is a Z80, a Gate Array, a 6845 and a sound chip, with a keyboard read through an 8255. The debugger builds the 464, the 664 and the 6128, and boots each to the `Ready` prompt of its own firmware.

```html
<colophon-debugger machine="cpc6128" snapshot="game.sna">
  <colophon-deck></colophon-deck>
  <colophon-disc-interface>
    <colophon-disc-drive unit="0"></colophon-disc-drive>
    <colophon-disc-drive unit="1"></colophon-disc-drive>
  </colophon-disc-interface>
  <!-- panels -->
</colophon-debugger>
```

Every attribute and event of `<colophon-debugger>` is set out in [the machine](machine/index.en.md). Only what a CPC does differently is set out here.

## The three models

| `machine` | Memory | In its case                     | Firmware                    |
| --------- | ------ | ------------------------------- | --------------------------- |
| `cpc464`  | 64K    | A cassette deck                 | `cpc464.rom`                |
| `cpc664`  | 64K    | A disc interface and a 3" drive | `cpc664.rom`, `amsdos.rom`  |
| `cpc6128` | 128K   | A disc interface and a 3" drive | `cpc6128.rom`, `amsdos.rom` |

A page writes the disc interface as [hardware](hardware.en.md), even on a 664 or a 6128. A 6128 written without one is built without one: no AMSDOS, and nothing to read a disc. A 464 written with one is a 464 with Amstrad's DDI-1 plugged in. [The emulator sets out the models](../emulator/machine.en.md#the-five-names) where it builds them.

## The CRTC type

`crtc-type` says which of the five 6845s the machine is built with, numbered as the CRTC Compendium numbers them:

| `crtc-type` | Part                                     |
| ----------- | ---------------------------------------- |
| `0`         | Hitachi HD6845S, or UMC UM6845           |
| `1`         | UMC UM6845R                              |
| `2`         | Motorola MC6845                          |
| `3`         | Amstrad 40489, an ASIC that emulates one |
| `4`         | Amstrad 40226, an ASIC that emulates one |

[What each type is here](../emulator/cpc/crtc-types.en.md) is set out where the chip is built. [A snapshot does not change it](../emulator/cpc/snapshots.en.md#what-a-snapshot-must-match).

## What it can do

- **It boots its firmware to `Ready`,** takes what is typed at it, and runs at the speed the hardware ran: [the Gate Array holds the processor off memory three cycles in four](../emulator/cpc/index.en.md#timing).
- **It reads discs wherever a disc interface is fitted,** through [the same AMSDOS ROM and controller the hardware had](../emulator/cpc/discs.en.md#the-interface-on-a-cpc). `CAT` catalogues a disc, and `RUN"` loads from one. A disc goes in or out while the machine runs, through [the discs panel](disc/index.en.md).
- **It reads tapes,** and turns the reel itself: [bit 4 of the 8255's port C is the motor](tape/index.en.md#who-turns-the-reel). `RUN"` reads a tape on a 464. On a 664 or a 6128, type `|TAPE` first.
- **It keeps a disc through a snapshot,** as [the hardware](hardware.en.md#as-the-machine-is-built) sets out.

What it cannot do is set out chip by chip [where the machine is built](../emulator/limits/index.en.md). The limit a reader meets first is [what a version 1 snapshot cannot carry](../emulator/limits/cpc.en.md#snapshots).

## The keyboard

The keyboard follows [the debugger's rules](machine/index.en.md#the-keyboard). Control is a key on this machine and software reads it, so it is passed through to the matrix.

[The keyboard panel](keyboard/index.en.md) shows the matrix as the machine reads it: ten lines of eight switches, read through the 8255 and the sound chip.

## The joysticks

On a CPC a joystick is part of the keyboard. [SOFT 968](https://archive.org/details/SOFT968TheAmstrad6128FirmwareManual), Amstrad's firmware manual, says so: both joysticks are scanned in the same way as keys.

| Joystick | Switches                     | Also                                                                          |
| -------- | ---------------------------- | ----------------------------------------------------------------------------- |
| 0        | Matrix line 9, keys 72 to 78 | Nothing else uses them                                                        |
| 1        | Keys 48 to 54                | The keys 6, 5, R, T, G, F and B, so it can always be played from the keyboard |

Each has Up, Down, Left, Right, Fire 1, Fire 2 and Spare, in the manual's names. The manual warns that the main button of an ordinary joystick is Fire 2.

There are three ways to hold joystick 0:

- **A gamepad.** The first pad the browser lists is joystick 0, and the second is joystick 1. The directional pad, or the left stick past half its travel, gives the directions. The first three buttons are Fire 2, Fire 1 and Spare, so the button under the thumb is the main one.
- **The cursor keys.** `joystick="cursors"` puts joystick 0 on them, with Z for Fire 2, X for Fire 1 and C for Spare, as Caprice32 and CPCEC do. While it is set, those seven keys are the joystick and nothing else.
- **A touch screen.** [`<colophon-cpc-joystick>`](joystick/index.en.md) draws the stick and the buttons.

Pads are read each time the browser draws the page, just before the machine runs, and only while it runs. A direction held when the machine stops stays held, so it can be stepped under. Every machine on a page reads the same pads. A browser lists a pad only once a button has been pressed on it, so press one first.

## The sound

What is heard is the stereo socket at the back of the case. The sound chip's three channels are joined as the machine's resistors join them, A with B on the left and C with B on the right, [as the emulator builds it](../emulator/cpc/sound.en.md#the-stereo-socket).

[The 6128's manual](https://archive.org/details/amstrad-cpc-6128-user-manual) tells its owner the sound "can also be fed to the auxiliary input socket of your stereo system". The debugger is built as though it were: it blocks the direct current, as the amplifier did, sets the volume, and plays the rest through the reader's speakers.

The machine's own loudspeaker is not what is heard, and neither is the VOLUME control at the rear of the case, which turns that loudspeaker alone. The manual says the socket gives "a fixed voltage signal", and leaves its volume to "the controls on the amplifier itself". [When the machine is heard](machine/index.en.md#when-it-is-heard) is the same on every machine.

## The firmware

The ROMs are Amstrad's, [distributable with emulators by the permission Amstrad gave in 1999](../emulator/machine.en.md#the-firmware). The browser fetches them from [Caprice32](https://github.com/ColinPitrat/caprice32)'s copies at a fixed commit, and checks and keeps them as [the machine](machine/index.en.md#the-firmware) sets out. `amsdos.rom` is fetched only for a machine with a disc interface fitted.
