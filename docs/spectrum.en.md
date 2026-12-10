---
title: The Spectrum
description: The two ZX Spectrums the debugger builds, their snapshots, keyboard, tapes, sound and firmware.
order: 6
---

A ZX Spectrum is a Z80, a ULA and memory, and the ULA is nearly everything else: it counts out the frame, draws the picture, reads the keyboard and drives the sound. The debugger builds Sinclair's 48K and Amstrad's grey +2, and boots each to its own firmware.

```html
<colophon-debugger machine="spectrum48" snapshot="game.z80">
  <colophon-deck></colophon-deck>
  <!-- panels -->
</colophon-debugger>
```

Every attribute and event of `<colophon-debugger>` is set out in [the machine](machine/index.en.md). Only what a Spectrum does differently is set out here.

## The two models

| `machine`       | Memory               | Boots to                                               | Sounds through  | Firmware                                     |
| --------------- | -------------------- | ------------------------------------------------------ | --------------- | -------------------------------------------- |
| `spectrum48`    | 48K                  | Sinclair's copyright line and BASIC                    | Its loudspeaker | `spectrum48.rom`                             |
| `spectrumplus2` | 128K, in eight banks | Its menu: Tape Loader, 128 BASIC, Calculator, 48 BASIC | The television  | `spectrumplus2-0.rom`, `spectrumplus2-1.rom` |

[The emulator sets out the two Spectrums](../emulator/spectrum/index.en.md) where it builds them.

## Snapshots

A Spectrum's snapshot is told by its name: `.z80` and `.szx` are read as those formats, and anything else as an SNA. At a `blob:` or a `data:` URL, the name is [the one in its fragment](machine/index.en.md#attributes).

## What it can do

- **It runs at the speed the hardware ran.** On this machine that means [the ULA stopping the processor's clock](../emulator/spectrum/index.en.md#contention), so what an instruction costs depends on where in the frame it began. The debugger's tick count is the machine's own.
- **It loads from tape:** `.tap`, `.tzx`, and `.cdt`, which is a `.tzx` under another name. The machine has no motor line, so the reader turns the reel from [the tape panel](tape/index.en.md#who-turns-the-reel).

A +2 has two joystick sockets on its side, and nothing here drives them.

Every panel answers on a Spectrum but those that watch a CPC's own chips: the screen, the CRTC, the Gate Array, the µPD765A, the touch joystick, and the disc panels.

[The memory panel](memory/index.en.md#the-two-spaces) numbers a Spectrum's `RAM` from where its RAM begins, not from the processor's zero.

## The keyboard

Forty switches, in eight half-rows of five. Each half-row is selected by one of the upper address lines held low. The keyboard follows [the debugger's rules](machine/index.en.md#the-keyboard), with these of its own:

- **Both shifts are keys,** and software reads them. Shift is CAPS SHIFT, and Control is SYMBOL SHIFT.
- **Delete and the arrows are two switches each.** Delete is CAPS SHIFT and `0`, and the four arrows are CAPS SHIFT and `5` to `8`. A 48K prints them on the digits, and a +2 gives them keys of their own wired to the same two switches. The browser's key closes both switches together and opens both together.
- **What a key means is the firmware's business.** In a 48K's BASIC, and a +2's 48 BASIC, a letter at the `K` cursor is a keyword: `p` typed at the start of a line is `PRINT`. A +2's 128 BASIC spells keywords out letter by letter.

## The sound

| Model | What is heard                                                                                                                                                                                                                                                                                         |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 48K   | The loudspeaker in the case: the voltage that bits 4 and 3 of the last write to the ULA leave across it, [as the emulator builds it](../emulator/spectrum/48k.en.md#the-speaker). A playing tape reached the same speaker on the hardware and does not here, so a tape loads in silence               |
| +2    | The television it was plugged into: the modulator's audio input, where the sound chip's three channels, the same two ULA bits and the tape's line meet, [as the emulator builds it](../emulator/spectrum/plus2.en.md#the-two-sound-outputs). A tape is heard as it loads, as the +2's manual promises |

The +2's SOUND socket at the back, which a monitor would take, is not what is heard. Either machine is heard in both ears, by the element itself, [as every machine is](machine/index.en.md#when-it-is-heard).

## The firmware

The 48K's ROM is Sinclair's and the +2's is Amstrad's, [distributable with emulators by the permission Amstrad gave in 1999](../emulator/machine.en.md#the-firmware). A +2's comes as two files, the halves of its one chip, read one after the other.

The browser fetches them from [zenzx](https://github.com/ha1tch/zenzx)'s copies at a fixed commit, which hold the same bytes as the Fuse copies the emulator fetches. It checks and keeps them as [the machine](machine/index.en.md#the-firmware) sets out.
