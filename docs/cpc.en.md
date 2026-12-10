---
title: The CPC
description: An Amstrad CPC as the debugger builds it, holds it for every panel watching it, and carries its keyboard, its joysticks and its sound.
order: 1
---

`<colophon-debugger>` builds a machine and holds it, and `machine` says which. It is the only element here that builds anything: the panels placed inside it find it by looking upward, and not one of them knows how to make one. It carries the keyboard and the joysticks as well, because a machine that cannot be typed at is a machine standing at its prompt forever. [Its sound](#the-sound) is its own too, heard with nothing placed inside it.

One element builds every machine, and the model it is given names the board: a 6128 and [a Spectrum](spectrum.en.md) are two values of one attribute, and the panels, which watch chips and not machines, stand in either unchanged. What the debugger knows besides the machine, the names a program was written with, is [set out with the panels](debugger/index.en.md#the-names-a-program-was-written-with).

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

| Attribute   | Default   | Read                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ----------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `machine`   | `cpc6128` | `cpc464`, `cpc664` or `cpc6128`. It settles which firmware is read and how much memory the machine is built with; [the three machines](../emulator/machine.en.md#the-five-names) are set out where they are built.                                                                                                                                                                                                                     |
| `crtc-type` | `0`       | Which of the five CRTC types the machine is built with, `0` to `4` as the CRTC Compendium numbers them: 0 Hitachi's HD6845S and UMC's UM6845, 1 UMC's UM6845R, 2 Motorola's MC6845, 3 and 4 the two Amstrad ASICs that emulate one. [What each of them is here](../emulator/cpc/crtc-types.en.md) is set out where the chip is built, and [a snapshot does not change it](../emulator/cpc/snapshots.en.md#what-a-snapshot-must-match). |
| `snapshot`  | —         | A snapshot to start from, fetched relative to the page. Without one the machine boots from reset and arrives at its prompt.                                                                                                                                                                                                                                                                                                            |
| `joystick`  | —         | `cursors` puts [joystick 0 on the cursor keys](#the-joysticks), with Z, X and C for its buttons. It is read as each key arrives, so it can be set or taken off a living page without a reboot.                                                                                                                                                                                                                                         |
| `volume`    | `0`       | The volume the machine is heard at, in decibels: `0` is the machine as it sounds, and `-60` or anything below it is silence. [The volume panel](debugger/volume.en.md) shows it and sets it.                                                                                                                                                                                                                                           |
| `muted`     | —         | Present, the machine is not heard at all, and no notice asks the reader for a press. Taken off, it is heard as soon as the page lets it be.                                                                                                                                                                                                                                                                                            |

Change any of these but `joystick`, `volume` and `muted` on a living page and the machine reboots: the one standing stops, a successor boots from the new values, and the element announces `machine:reboot` for every panel to rebuild by. A different game arrives into the same instruments as easily as an attribute is typed.

The disc interface, its drives and the deck are [the hardware](hardware.en.md), elements of their own written inside the debugger, and the discs and tapes are put into them there. The 664 and the 6128 have a disc interface in their case, and a page writes that too: a 6128 written without a disc interface is a 6128 built without one, with no AMSDOS and nothing to read a disc. The 464's deck, like every machine's, stands whether it is written or not.

A machine that cannot be built is announced with `machine:failed`, whose `detail` is the error that stopped it; one about a file names the file, whether the firmware, the snapshot, or a disc or a tape inside it. A `blob:` or a `data:` URL has no path to take that name from, so one made for a file carries the file's name in its fragment, `blob:…#game.sna`.

The element takes focus, and gives itself a `tabindex` if the page has not given it one.

## The keyboard

While the element itself holds focus, every key it recognises is pressed on the machine's own matrix rather than on the page. A field being edited in a panel is not the element, so a register being typed into keeps its keystrokes and the machine never sees them.

Control is a key on this machine and software reads it, so it is passed through. Command is not a key on this machine, so anything held with it is left to the browser.

Two things are handled that a plain forwarding would get wrong. The browser repeats a held key and so does the firmware, so a repeat is not pressed a second time. And the firmware reads the matrix once a frame, which means a key pressed and released between two reads was never pressed at all — a release is therefore held back until a frame has been presented since the press, or the keystroke would be lost, and any shift held with it would carry into the next one. That rule is the machine's rather than the keyboard's, so a joystick's switches obey it too.

Focus leaving the element lets go of every key the keyboard was holding, under the same rule. It lets go of nothing else: a gamepad has no focus to lose, [the touch joystick](debugger/joystick.en.md) lets go when the thumb does, and a switch closed by hand in [the keyboard panel](debugger/keyboard.en.md) is the reader's to open.

## The joysticks

On this machine a joystick is part of the keyboard. The firmware guide says so in as many words: both are scanned in the same way as keys, and the second occupies the same locations in the key matrix as certain other keys and is indistinguishable from them. Joystick 0 has matrix line 9 to itself, keys 72 to 78 in the firmware's numbering; joystick 1 lies over keys 48 to 54 of the main keyboard — 6, 5, R, T, G, F and B — so it can be played from the keyboard on any page, and always could. Each has Up, Down, Left, Right, Fire 1, Fire 2 and a Spare button, in the manual's names; the manual also warns that the main button of an ordinary joystick is Fire 2, and that is the name kept here.

A gamepad plugged into the browser is a joystick. The first the browser lists is joystick 0 and the second joystick 1, read by the standard layout the Gamepad specification defines: the directional pad or the left stick past half its travel for the directions, and the first three buttons for Fire 2, Fire 1 and Spare — the button under the thumb is the main one. The pads are read once an animation frame, just before the machine runs the frames it owes, and only while it runs: a stopped machine reads nothing, so a direction held when it stopped stays held for as long as it stands, and can be stepped under. Every machine on a page reads the same pads. A browser lists a pad only once a button has been pressed on it, so a pad that seems to do nothing wants a press first.

`joystick="cursors"` puts joystick 0 on the keyboard: the cursor keys for the directions, Z for Fire 2, X for Fire 1 and C for Spare, which is where Caprice32 and CPCEC put them. While it is set those seven keys are the joystick and nothing else, so the machine's own cursor keys are out of reach until it is taken off again. It is joystick 0 alone that is put there; joystick 1 needs no such help, being keys already.

A screen that is touched has neither keys nor a pad, and [`<colophon-cpc-joystick>`](debugger/joystick.en.md) draws joystick 0 on it instead: a stick under one thumb, Fire 2 and Fire 1 under the other.

## What it brings with it

Three things are the debugger's own rather than any page's: the actions offered by the right button, the form that takes down a breakpoint, and [the notice](#when-the-machine-is-heard) that asks for a press before the machine can be heard. Each is raised on the page when it is called for and taken away when it is done with, so none takes a place among the panels and none has to be asked for — a page that named no panel at all still has all three, because what they carry belongs to the machine and not to the furniture that lists it.

## When the machine arrives

The module that carries the machine is fetched after the elements have reached the page, so there is a moment in which `<colophon-debugger>` is standing there holding nothing. The panels are built for it: they wait, and begin watching when the element announces that a machine has arrived. Nothing placed inside should look for one once and expect to find it.

## What this machine can do

It boots its own firmware to the Ready prompt, takes what is typed at it, and runs at the speed the hardware ran — [the Gate Array holds the processor off the memory three cycles in four](../emulator/cpc/index.en.md#timing), which is the tax that makes a CPC behave like a CPC.

It reads discs wherever a disc interface is fitted, the one in a 664's or a 6128's case or the one a DDI-1 gave a 464, through [the same AMSDOS ROM and the same controller the hardware had](../emulator/cpc/discs.en.md#the-interface-on-a-cpc), so `CAT` catalogues a disc and `RUN"` loads off one. A disc [a page puts in](hardware.en.md) is in the drive before the machine has run a tick; [the drawers](debugger/disc.en.md) are where one goes in or comes out later, and a disc goes in while the machine runs, as a disc does.

It reads tapes too, and the board turns the reel itself: [bit 4 of the 8255's port C is the motor](debugger/tape.en.md#who-turns-the-reel), so the machine starts and stops the reel and there is nothing for a reader to press. `RUN"` reads a tape on a 464; on a 664 or a 6128 the AMSDOS ROM holds the filing system, so `|TAPE` comes first.

A machine loading a snapshot with a disc in the drive keeps both. Building a machine empties its drives, so the snapshot is laid over the machine as it is built and the disc goes in after; a snapshot carries nothing about the drives, so the order changes nothing either of them holds.

It sounds, through its stereo socket, as [the next section](#the-sound) sets out.

What it cannot do yet is set out chip by chip [where the machine is built](../emulator/limits/index.en.md). The one a reader of these panels meets first: [what a version 1 snapshot cannot carry](../emulator/limits/cpc.en.md#snapshots) decides how exactly a machine can be picked up again.

## The sound

What is heard is the stereo socket at the back of the case: the sound chip's three channels joined as the board's resistors join them, A with B on the left and C with B on the right, [as the emulator builds it](../emulator/cpc/sound.en.md#the-stereo-socket). The socket has no capacitor and carries its direct current, which whatever was plugged into it blocked. The machine's own loudspeaker, behind a filter and an amplifier of its own, is not what is heard, and nor is the VOLUME control at the rear of the case, which sets that loudspeaker alone: [the 6128's manual](https://archive.org/details/amstrad-cpc-6128-user-manual) says the socket gives "a fixed voltage signal", and leaves its volume to "the controls on the amplifier itself".

[The 6128's manual](https://archive.org/details/amstrad-cpc-6128-user-manual) tells its owner, in its first chapter, that "the sound can also be fed to the auxiliary input socket of your stereo system, using the socket on the computer marked STEREO", and the element is built as though its machine had been plugged into one: it blocks the direct current, sets the volume, and plays what is left through the reader's own speakers. Nothing has to be placed inside it for the machine to be heard. The volume is the element's, as a `<video>` carries its own: `volume` sets it, `muted` silences it, and [`<colophon-volume>`](debugger/volume.en.md) is where a reader turns it up or down, beside a meter for each channel.

## When the machine is heard

A page may make no sound until its reader has done something on it, and [the browser decides what counts](https://html.spec.whatwg.org/multipage/interaction.html#activation-triggering-input-event): a key, though not a modifier or Escape alone, or a click or a touch. A machine built on a page its reader has pressed already, such as one a page builds after a click, is heard at once wherever the browser lets an earlier press count, as [Chromium's policy](https://developer.chrome.com/blog/autoplay) does. Otherwise the debugger lays a notice in the bottom-right corner of the window: `Press a key or click to hear the machine.` The machine is then heard from the first press anywhere on the page, on the machine, on the notice or on the page around them, a click counting as it is let go. The notice stands until the sound runs, and comes back should the browser hold it back again. The debugger waits for a press even where a browser would let the page sound without one, since most browsers can only be asked by trying, and a refused try leaves a warning on the page's console. A page woken is woken whole, for every machine on it, one built afterwards included. A muted machine asks for nothing and lays no notice.

A machine is then heard while it runs at the speed the hardware ran, and only then. Stopped, or stepped by an instruction, a line, a row or a frame, it is silent, because a stop is a moment and not a sound; stepping over a call or out of one lets it run until the call returns, and that run is heard like any other. Stood in the past, stepped back or profiled it is silent, because what [the record](debugger/record.en.md) runs again to get there was heard once already; and run faster than it ran it is silent, because it would be heard at another pitch.

It is heard about a twentieth of a second after the machine made it: the page runs the machine a frame at a time, and the sound is held that far ahead of the speakers so that the frames are heard as one sound and not as a frame's sound at a time. A page served without a secure context has no way of playing it; there the machine is silent, lays no notice, and [the volume panel](debugger/volume.en.md)'s fader is disabled at its foot.

## The firmware

The images are Amstrad's, [distributable with emulators by the permission Amstrad gave in 1999](../emulator/machine.en.md#the-firmware), and the debugger distributes none of them. Before a machine is built, the reader's own browser fetches each image it needs from [Caprice32](https://github.com/ColinPitrat/caprice32)'s copy at a fixed commit, and checks it against the SHA-256 the emulator's own fetch script pins it by. One that cannot be fetched, or is not the image pinned, stops the machine being built, and `machine:failed` names it. One that is the image pinned is kept in the browser's storage for the page's origin, under its hash, and no machine built after that fetches it again. `amsdos.rom` is fetched only for a machine that has the disc interface fitted.

The browser checks an image with its own cryptography, which it gives only to a page in a secure context, served over HTTPS or from `localhost`, or opened from the filesystem: a page served any other way builds no machine.
