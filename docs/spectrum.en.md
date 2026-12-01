---
title: The Spectrum
description: The element that builds a ZX Spectrum, holds it for every panel watching it, and carries the keyboard and the sound.
order: 2
---

`<colophon-spectrum>` builds a machine and holds it, exactly as [`<colophon-cpc>`](cpc.en.md) does. It is the second machine, and it arrived beside the first rather than underneath it: there is no element here that builds _a machine_ in the abstract, because a machine is a board with particular chips soldered to it and the element that builds one has to know which.

What was promised of the panels held. The processor, the memory, the disassembly, the keyboard and the marks a machine stops on watch chips rather than boards, so every one of them came to this machine; what each needed was to be handed the machine's own numbers — the window its monitor paints, the legends on its keys, the width of its memory — instead of assuming a CPC's.

```html
<colophon-spectrum model="spectrum48">
  <!-- panels -->
</colophon-spectrum>
```

| Attribute  | Default      | Read                                                                                                                                                                                                                                                |
| ---------- | ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `model`    | `spectrum48` | `spectrum48`, the 48K, or `spectrumplus2`, Amstrad's grey +2: [the two Spectrums the emulator builds](../emulator/machine.en.md#the-zx-spectrum).                                                                                                   |
| `snapshot` | —            | A snapshot to start from, fetched relative to the page and known by its name: one ending `.z80` or `.szx` is read as that format, and any other as an SNA. Without one the machine boots from reset and arrives at its prompt, or a +2 at its menu. |
| `symbols`  | —            | A file of named addresses, fetched relative to the page, under which the program can be read back. [Which dialect it is in](debugger/symbols.en.md#the-files-it-reads) is settled by the file itself rather than by what it is called.              |
| `tape`     | —            | A `.tap`, `.tzx` or `.cdt` to put in the deck, fetched relative to the page. It goes in stopped: [pressing PLAY](debugger/tape.en.md#who-turns-the-reel) is the reader's.                                                                           |
| `roms`     | `/roms`      | Where the firmware is looked for. The default stands at the root of the site whatever the page's own address; a relative value here is resolved against the page.                                                                                   |
| `volume`   | `0`          | The volume the machine is heard at, in decibels: `0` is the machine as it sounds, and `-60` or anything below it is silence. [The volume panel](debugger/volume.en.md) shows it and sets it.                                                        |
| `muted`    | —            | Present, the machine is not heard at all, and no notice asks the reader for a press. Taken off, it is heard as soon as the page lets it be.                                                                                                         |

Change any of these but `volume` and `muted` on a living page and the machine reboots, and the element announces `machine:reboot` for every panel to rebuild by — the same rule the CPC element follows, for the same reason.

The element takes focus, and gives itself a `tabindex` if the page has not given it one.

## The keyboard

Forty switches, in eight half-rows of five, each half-row selected by one of the upper address lines held low. While the element itself holds focus, every key it recognises is pressed on that matrix rather than on the page; a field being edited in a panel is not the element, so a register being typed into keeps its keystrokes.

Both shifts are keys here and software reads them, so Shift is CAPS SHIFT and Control is SYMBOL SHIFT. Command is not a key on this machine, so anything held with it is left to the browser.

Forty switches carry upwards of two hundred meanings between them, which is why the arrows and delete are not switches of their own: delete is CAPS SHIFT and `0`, and the four arrows are CAPS SHIFT and `5` to `8`. On a 48K they are legends printed on the digits; a +2 gives them keys of their own, wired to close the same two switches. A browser key that stands for one of those closes both switches together and opens both together, which is what a finger reaching across the case, or a +2's own key, does.

What arrives is the machine's business and not this element's. In a 48K's BASIC, and a +2's 48 BASIC, a letter at the `K` cursor is a keyword, so `p` typed at the start of a line is `PRINT` and not a letter, where a +2's 128 BASIC spells its keywords out letter by letter — that is the firmware's doing, and the debugger neither helps it nor gets in its way.

The release rule is the CPC's, and for the same reason: the firmware reads the matrix once a frame, so a key pressed and let go between two reads was never pressed at all, and a release is held back until a frame has been presented since the press.

## What this machine can do

A 48K boots its firmware, shows the copyright line Sinclair put in it, takes what is typed at it and runs BASIC. A +2 boots to its menu, under Amstrad's copyright, and goes from there to the Tape Loader, 128 BASIC, the Calculator or 48 BASIC. It runs at the speed the hardware ran, which on this machine means [the ULA stopping the processor's clock rather than asserting a wait line](../emulator/machine.en.md#the-zx-spectrum) — so what an instruction costs depends on where in the frame it began, and the debugger's tick count is the machine's own.

Every panel but the ones that watch a CPC's own chips answers here: [the controls](debugger/controls.en.md), [the monitor](debugger/monitor.en.md), [the volume](debugger/volume.en.md), [the ULA](debugger/ula.en.md), [the Z80](debugger/z80.en.md), [the disassembly](debugger/disassembly.en.md), [the memory](debugger/memory.en.md), [the keyboard](debugger/keyboard.en.md), [the tape](debugger/tape.en.md), [the breakpoints](debugger/breakpoints.en.md) and [the profile](debugger/profile.en.md). The memory panel's physical space begins where the machine's RAM begins, which on a 48K is `&4000`: nothing answers below it, so physical zero is the first byte the processor can write. A +2's holds its eight banks in order, bank 0 first, whichever of them the processor sees at the time.

It loads from tape — `.tap` and `.tzx`, and the `.cdt` that is a `.tzx` under another name — and [the deck](debugger/tape.en.md) is the reader's to turn, because this machine has no motor line to turn it with. It sounds, through a 48K's loudspeaker or a +2's television, as [the next section](#the-sound) sets out. A +2 has two joystick sockets on its side, and nothing here drives them. [The screen](debugger/screen.en.md) is the CPC's alone, because reading a region of memory as a picture means reading it in that machine's own arrangement, and a Spectrum's is not the CPC's.

## The sound

What is heard of a 48K is the loudspeaker inside the case: the voltage that bits 4 and 3 of the last write to the ULA leave across it, [as the emulator builds it](../emulator/machine.en.md#the-zx-spectrum). A playing tape reached the same speaker on the hardware and does not reach it here, so a tape loads in silence.

A +2 has no loudspeaker, and what is heard of it is the television it was plugged into: the voltage at the modulator's audio input, where the sound chip's three channels, those same two bits of the ULA and the tape's line meet, [as the emulator builds it](../emulator/machine.en.md#the-zx-spectrum). So a tape is heard as it loads, as the +2's manual promises. The SOUND socket at the back, which a monitor would take, is not what is heard.

It is heard in both ears, on the same terms as [a CPC](cpc.en.md#the-sound): by the element itself, at its `volume` and unless it is `muted`, with nothing placed inside it, and [only when a CPC would be heard](cpc.en.md#when-the-machine-is-heard).

## The firmware

The 48K's image is Sinclair's and the +2's Amstrad's, [distributable with emulators on the permission Amstrad gave in 1999](../emulator/machine.en.md#the-firmware), which the emulator's own fetch script records and pins by hash. A +2's comes as two files, `spectrumplus2-0.rom` and `spectrumplus2-1.rom`, the halves of its one chip, read one after the other. `npm run roms:fetch` brings them down with the others and they are never committed; where they must then stand is what `roms` says.
