---
title: The machine
description: The element that builds a CPC or a Spectrum and holds it for every panel, with its attributes, its events, its keyboard, its sound and its firmware.
order: 4
---

`<colophon-debugger>` is the only element here that builds anything. It builds the machine its `machine` attribute names, holds it, and carries what every machine needs: a keyboard, a sound, and the names its program was written with. The panels placed inside it find it by looking upward, and none of them knows how to make a machine.

```html
<colophon-debugger machine="cpc6128" snapshot="game.sna" symbols="game.noi" volume="-6">
  <colophon-deck></colophon-deck>
  <colophon-disc-interface>
    <colophon-disc-drive unit="0" src="game.dsk"></colophon-disc-drive>
    <colophon-disc-drive unit="1"></colophon-disc-drive>
  </colophon-disc-interface>
  <colophon-controls></colophon-controls>
  <colophon-monitor zoom="1.5"></colophon-monitor>
</colophon-debugger>
```

## Attributes

| Attribute   | Default   | Machines | Read                                                                                                                     | Changed on a living page        |
| ----------- | --------- | -------- | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------- |
| `machine`   | `cpc6128` | Both     | The model to build: `cpc464`, `cpc664`, `cpc6128`, `spectrum48` or `spectrumplus2`                                       | Reboots                         |
| `snapshot`  | —         | Both     | A snapshot to start from, fetched relative to the page. Without one the machine boots to its prompt, or a +2 to its menu | Reboots                         |
| `crtc-type` | `0`       | CPC      | Which of the five CRTC types the machine is built with, `0` to `4`, as [the CPC](../cpc.en.md#the-crtc-type) lists them  | Reboots                         |
| `symbols`   | —         | Both     | A file of names, fetched relative to the page, as [below](#the-names-a-program-was-written-with)                         | Read again; the machine runs on |
| `joystick`  | —         | CPC      | `cursors` puts [joystick 0](../cpc.en.md#the-joysticks) on the cursor keys, with Z, X and C for its buttons              | Followed at the next key        |
| `volume`    | `0`       | Both     | The volume in decibels. `0` is the machine as it sounds, and `-60` or below is silence                                   | Followed at once                |
| `muted`     | absent    | Both     | Present, the machine is not heard and no notice asks for a press                                                         | Followed at once                |

A reboot stops the current machine and builds a successor from the new values, in the same panels. Every panel rebuilds itself on `machine:reboot`.

Snapshots, discs and tapes are named by their files. A `blob:` or a `data:` URL has no path to name a file, so one made for a file carries the file's name in its fragment: `blob:…#game.sna`. A Spectrum's snapshot is read by that name, as [the Spectrum](../spectrum.en.md#snapshots) sets out.

The hardware inside the debugger, the disc interface, its drives and the deck, is set out in [the hardware](../hardware.en.md).

## Events

The debugger dispatches each of these on itself, except `medium:failed`. That one is dispatched on the drive or the deck that refused the disc or the tape, and bubbles up through the debugger.

| Event                 | When                                                                               | `detail`                            |
| --------------------- | ---------------------------------------------------------------------------------- | ----------------------------------- |
| `machine:ready`       | A machine has been built, its snapshot laid over it and its discs and tapes put in | —                                   |
| `machine:reboot`      | A successor is being built, in any case below                                      | —                                   |
| `machine:failed`      | A machine could not be built                                                       | The error, naming the file at fault |
| `symbols:ready`       | The file of names has been read, and the panels are rebuilt around it              | —                                   |
| `symbols:failed`      | The file of names could not be read as names                                       | The error                           |
| `medium:failed`       | A disc or a tape could not be put in, in either case below                         | The error                           |
| `arrangement:changed` | A panel was moved or closed                                                        | —                                   |

`machine:reboot` is announced in each of these cases:

- **An attribute that reboots** has changed.
- **A disc interface** is fitted or taken off, as [the hardware](../hardware.en.md#changing-the-hardware) sets out.
- **A drive's or the deck's `src`** arrives, changes or leaves while the debugger [waits for the media](../hardware.en.md#as-the-machine-is-built), or after a disc or a tape stopped the building.
- **A session's `Reset`** is chosen, in [the machine menu](../sessions/index.en.md#the-machine-menu).

`medium:failed` is announced in either of these cases:

- **After the machine is built,** a disc or a tape put in is refused, or its file cannot be fetched.
- **While the machine is being built,** a reader's file is refused. The machine is built without it. A page's `src` refused then stops the building instead, with `machine:failed`.

A machine that cannot be built is named by its fault: `Drive A refuses game.dsk: the image does not begin like a disc image`. The fault may be in the firmware, the snapshot, or a disc or a tape put in as the machine is built.

## When the machine arrives

The module that carries the machine is fetched after the elements reach the page, so for a moment `<colophon-debugger>` holds no machine. The panels wait for `machine:ready` and begin watching then. A script that looks for the machine should do the same.

## The names a program was written with

The debugger also holds what the machine does not know: the names the program was written with. They are read from the file `symbols` names, and every panel inside uses the same names.

```html
<colophon-debugger machine="cpc6128" snapshot="game.sna" symbols="game.noi">
  <colophon-disassembly></colophon-disassembly>
  <colophon-symbols></colophon-symbols>
</colophon-debugger>
```

[The symbols](../symbols/index.en.md#the-files-it-reads) set out which files are read. The file is settled by its content, not by its name.

The names belong to the program, not to the machine. So a rebooted machine keeps them, and changing `symbols` leaves the machine running. When the file has been read the debugger announces `symbols:ready`. A file that cannot be read as names is refused with `symbols:failed`, and the panels go on without names. A debugger with no file has panels that know no names, and is otherwise the same.

## The keyboard

The debugger takes focus, and gives itself a `tabindex` if the page has not. While it holds focus, every key it recognises is pressed on the machine's key matrix instead of on the page.

- **A field in a panel is not the debugger.** A register being typed into keeps its keystrokes, and the machine never sees them.
- **Command is not a key on either machine**, so anything held with it is left to the browser. Control is a key on both, as [the CPC](../cpc.en.md#the-keyboard) and [the Spectrum](../spectrum.en.md#the-keyboard) set out.
- **A held key is not repeated.** The browser repeats a held key and so does the firmware, so the debugger presses it once.
- **A release waits for a frame.** The firmware reads the matrix once a frame, so a key pressed and released between two reads was never pressed. A release is held back until a frame has been presented since the press. A joystick's switches follow the same rule.
- **Focus leaving the debugger releases every key it holds.** It releases nothing else: a gamepad, [the touch joystick](../joystick/index.en.md) and a switch closed in [the keyboard panel](../keyboard/index.en.md) stay held until they are released where they were pressed.

## The sound

Every machine is heard by itself, with nothing placed inside it, as a `<video>` is. `volume` sets how loud, `muted` silences it, and [the volume panel](../volume/index.en.md) is where a reader turns it up or down. What each machine sounds through is its own: [a CPC's stereo socket](../cpc.en.md#the-sound), and [a Spectrum's speaker or television](../spectrum.en.md#the-sound).

### When it is heard

A machine is heard only while it runs at the speed the hardware ran:

| The machine                                                              | Heard                                  |
| ------------------------------------------------------------------------ | -------------------------------------- |
| Running at 1×                                                            | Yes                                    |
| Stepping over a call or out of one, which runs it until the call returns | Yes                                    |
| Stopped, or stepped by an instruction, a scanline, a row or a frame      | No                                     |
| Standing in the past, stepped back, or replayed by the profile           | No                                     |
| Running faster than 1×                                                   | No: it would be heard at another pitch |

A browser lets a page make no sound until its reader has pressed something on it. [The browser decides what counts](https://html.spec.whatwg.org/multipage/interaction.html#activation-triggering-input-event): a click, a touch, or a key that is not a modifier or Escape alone. Until then the debugger lays a notice in the bottom-right corner of the window:

![The notice, a dark box reading: Press a key or click to hear the machine.](notice@2x.png)

The first press anywhere on the page wakes the sound for every machine on it. A click counts as it is released. The notice comes back if the browser holds the sound back again. A muted machine asks for nothing and lays no notice.

The debugger waits for a press even where a browser would allow sound without one. Most browsers can only be asked by trying, and a refused try leaves a warning on the console. A machine built after a press, such as one a page builds on a click, is heard at once where the browser lets that press count, as [Chromium's policy](https://developer.chrome.com/blog/autoplay) does.

The sound reaches the speakers about a twentieth of a second after the machine made it. The page runs the machine a frame at a time, and the sound is held that far ahead so that the frames are heard as one sound.

A page without a secure context cannot play sound. There the machine is silent, lays no notice, and the volume panel's fader is disabled.

## What belongs to no panel

Three things belong to the debugger and not to any panel:

- the list of actions the right button opens, as [every panel](../panels/index.en.md#the-right-button) offers;
- the form that sets a [breakpoint](../breakpoints/index.en.md#setting-one);
- the notice that asks for a press.

Each is raised on the page when it is needed and taken away when it is done. None takes a place among the panels, and a page with no panels at all still has all three.

## The firmware

The debugger serves no firmware. Before a machine is built, the reader's own browser fetches each ROM it needs, and checks it against the SHA-256 that the emulator's fetch script pins it by. [The CPC](../cpc.en.md#the-firmware) and [the Spectrum](../spectrum.en.md#the-firmware) say where their ROMs come from.

- **A ROM that is the one pinned is kept** in the browser's storage for the page's origin, under its hash. No machine built afterwards fetches it again.
- **A ROM that cannot be fetched, or is not the one pinned,** stops the machine being built, and `machine:failed` names it.
- **The browser checks a ROM with its own cryptography,** which it gives only to a page in a secure context: served over HTTPS or from `localhost`, or opened from the filesystem. A page served any other way builds no machine.
