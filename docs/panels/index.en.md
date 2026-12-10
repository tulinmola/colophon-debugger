---
title: What every panel does
description: What every panel shares — its heading and options, the values a reader edits, its attributes, what is lit when it changes, its colours, its zoom and its recording, and the actions the right button offers.
order: 8
---

Every panel watches one part of the machine and keeps to the same few habits, so a reader who has learned one has learned how to read them all. Those habits are set out here once, and each panel's own page says only what is its own. A panel is as wide as what it holds.

## The heading and its options

![A memory panel headed Memory, showing Space CPU and At &2C15, with the three dots opened on a menu holding Label, Lines, Width, Scroll and Close.](heading@2x.png)

The heading carries the panel's name, and whatever a reader must see while working:

- a control that acts on what the panel holds, such as the `+` that sets a breakpoint, or the pencil and the cross beside one;
- a control that says the panel is narrowed or moved, such as the funnel over the symbols and the count beside it.

The rest is in the options menu, behind the three dots at the heading's right. It holds what sets how a panel reads, and what a panel does with itself. Every panel has the three dots, because every panel can at least be closed.

Two panels keep the fields a reader works them with under the heading instead, always in view:

- **[The memory](../memory/index.en.md#moving):** `Space` and `At`.
- **[The profile](../profile/index.en.md):** `Start`, `Mode` and `End`.

The options are the panel's own controls:

- **A circle** takes one of its choices.
- **A square** takes any of them.
- **A field** takes a value, and refuses one that is wrong, as [values a reader can change](#values-a-reader-can-change) sets out.

Most options are attributes. Setting one in the menu writes it onto the element, so a panel set up by hand can be copied off the page as the markup that would declare it. An option [followed in place](#attributes), such as a zoom, leaves the menu open. One that builds the panel again, such as the lines of a listing, closes it.

## Values a reader can change

A value a reader can change is a form control, and the browser does the editing:

- **A value is written when the control commits it,** and at no other moment. A half-typed value is never written, and neither is one the control refuses.
- **A field holding focus is left alone** while the machine runs underneath it, so what a reader is typing survives the redraw.
- **Escape puts the field back** to what the machine holds, and commits nothing.
- **A field in the Z80, the CRTC, the Gate Array, the µPD765A or the drive offers its whole value selected** when it takes focus, so what is typed replaces it.

In the options menu, a field closed half typed, or holding a value it refuses, lets the value go. A click elsewhere commits what the field holds. Escape closes the menu and commits nothing.

Numbers are read by their kind:

- **An address, a byte or a colour code** is read as hexadecimal. An attribute takes it with or without the `&` before it.
- **A count,** such as `lines` or `width`, is read as a decimal number.

## Attributes

An attribute is a reader's choice. A value that moves with the machine is the machine's, and never an attribute.

An attribute changed on a living page is taken in one of two ways:

- **Most build the panel again** around the new value. The panel lets go of anything the old value meant, such as a selection or a focus, and an open options menu closes.
- **Some are followed in place.** The panel takes the new value without being built again, and an open options menu stays open.

These are the attributes followed in place:

| Panel                                                 | Attributes                  |
| ----------------------------------------------------- | --------------------------- |
| [The monitor](../monitor/index.en.md)                 | `zoom`                      |
| [The CPC's screen](../screen/index.en.md)             | `zoom`, `view`              |
| [The memory overview](../memory-overview/index.en.md) | `zoom`, `heat`              |
| [The memory](../memory/index.en.md)                   | `base`, `space`, `noscroll` |
| [The profile](../profile/index.en.md)                 | `start`, `mode`, `end`      |

[The machine](../machine/index.en.md#attributes) says how `<colophon-debugger>` takes its own attributes.

## What has changed

![The CRTC after one step by row. C0 &02 and C4 &09 are written in amber, and every other counter and register in white.](changed@2x.png)

A value that is not what it was before the machine last moved is lit: written in amber.

- after a step, what the step changed;
- while the machine runs, what changed between the last two redraws;
- after a reader writes a value, that value.

A value stays lit through every redraw while the machine is stopped. It turns plain when the machine moves again and leaves the value as it found it. [The Z80](../z80/index.en.md), [the CRTC](../crtc/index.en.md), [the Gate Array](../gate-array/index.en.md), [the ULA](../ula/index.en.md), [the µPD765A](../upd765/index.en.md), [the drive](../drive/index.en.md) and [the memory](../memory/index.en.md#how-a-byte-is-drawn) light what has changed.

Amber compares what a panel showed with what it shows now. It does not count writes:

- **A register written with the value it already held stays plain,** and so does one changed and put back between two moves.
- **A counter the machine advances by itself is lit after every move,** so amber on a counter tells little.
- **A run that stops on a breakpoint** lights only what changed since its last redraw. [A step over a call, or a step out](../disassembly/index.en.md#stepping), is such a run.
- **A machine told to stop finishes the instruction it is in.** That is a move like any other, so what is lit is what the end of that instruction changed.

## The colours

| Colour                  | What it means                                                                                            | For example                                                                                                                                                                                                              |
| ----------------------- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| White                   | A value as the machine holds it, and a choice that is on                                                 | A register, a byte that is not zero, the instruction under the program counter, a name line in the disassembly, the program counter's ring in the memory overview, a chosen option                                       |
| Dim                     | The panel's own words, and what the debugger works out                                                   | The names of fields, the addresses down a dump's side, a dump's text column, the instructions away from the program counter, a zero in the memory, the stack pointer's ring, a choice that is off, a disabled button     |
| Amber                   | A value that changed when the machine last moved, and the machine standing in the past                   | [A value that has changed](#what-has-changed), [the controls](../controls/index.en.md) while the machine stands in the past, the note that a choice builds the machine again                                             |
| Blue                    | What is singled out now: held, chosen, sent to, or under the program counter                             | A switch held in the keyboard or the joystick, the controls' chosen grain, the byte a dump was sent to, the tint behind the highlighted line, the field being edited, a panel being dragged, an alignment that will hold |
| Red                     | A breakpoint, a recording under way, and what failed or was refused                                      | An armed breakpoint, the breakpoint that fired, the three dots while a recording runs, a value a field refuses, a refused disc or tape, an alignment that will not hold                                                  |
| Orange, teal and violet | [Heat](../memory-overview/index.en.md#the-heat): a byte the processor has just written, read or executed | The memory overview, and [the screen's heat view](../screen/index.en.md#the-heat-view), which shows writes alone, in orange                                                                                              |
| Grey                    | A picture drawn by brightness alone                                                                      | The bytes of the memory overview, and the screen ahead of the beam                                                                                                                                                       |

![A disassembly stopped on a breakpoint at the RET at &297F. The first line, _renderer_waitForSemaphore+&04, is dim, and the name line _renderer_waitForScanline: is white. The line under the program counter is highlighted, the other addresses and bytes are dim, and a red dot is beside each of the two breakpoints, at &297F and &2983.](colours@2x.png)

In the disassembly, a name line is white and the line giving how far into a routine a listing begins is dim, as [the disassembly](../disassembly/index.en.md#the-names) sets out.

## Zoom

[The monitor](../monitor/index.en.md), [the CPC's screen](../screen/index.en.md) and [the memory overview](../memory-overview/index.en.md) each have a `zoom`. It scales the picture on the page, and changes nothing that is drawn or recorded.

- **The options offer ×1, ×1.5, ×2, ×3 and ×4.** The zoom is followed in place, so the menu stays open while it is turned.
- **A `zoom` the page declares is added to the choices,** so the menu shows the zoom however it was set.
- **A `zoom` set later on a living page, and not among the choices,** leaves none of them chosen.

## Recording

[The monitor](../monitor/index.en.md) and [the CPC's screen](../screen/index.en.md) can record their picture as a video. The button is under `Record` in the options menu.

- **`Start recording` begins a recording.** `Stop recording` takes its place. It ends the recording, and the browser saves the video as WebM or MP4, whichever it can make.
- **The file is named for the panel's heading,** such as `colophon-monitor.webm`.
- **While a recording runs, the three dots are red,** and they stay red until it stops.
- **Only the picture is kept.** The heading and the options stay outside it.
- **A recording is the size of the picture at `zoom="1"`,** whatever the zoom. Each panel's page gives its size.
- **A browser that cannot record a canvas** leaves the button disabled.

## The right button

The right button on anything a panel shows asks what can be done with it. Each panel answers for its own items with a list of actions, because only it knows what each item is, such as a byte and its address.

![The list of actions open on the LD (HL),A at &297E under _renderer_waitForSemaphore+&04 in the disassembly: Add breakpoint… and Show in Memory.](actions@2x.png)

An action does one of two things:

- **It acts on the machine,** such as setting a breakpoint. A breakpoint stays set whether or not any panel lists it.
- **It sends something to another panel,** such as showing an address in [the memory](../memory/index.en.md#moving). One action is offered for each such panel in the same machine, under its label, and only the one chosen moves. A page without that panel is offered nothing.

The list of actions and the breakpoint form belong to [the debugger](../machine/index.en.md#what-belongs-to-no-panel), not to any panel, so they work on every page however few panels it has. Every action can be reached another way.

The list opens with its first action under the keyboard. The arrows move between actions, `Home` and `End` go to the first and the last, `Enter` takes the focused one, and `Escape` closes the list having taken none.

## What a panel costs

Nothing is added to the machine to watch it. The machine is a step function whose chips are plain structures anyone may read, and every tick already returns the bus. So the panels read what is there anyway: a machine with no panels watching it runs at the same speed. [The emulator's rule](../../emulator/observation.en.md#the-rule) is that a machine fact belongs in the machine and observation belongs in the host.

[What a breakpoint costs](../breakpoints/index.en.md#what-it-costs) is set out with the breakpoints. [The record](../record.en.md#what-is-kept) costs the machine 1.9% of its speed.

A panel redraws when the machine reports that its state has moved, and never on a clock of its own:

- **while the machine runs,** once a frame;
- **while it is stopped,** after every step, stop, rewind and edit.

[The monitor](../monitor/index.en.md) redraws only when the machine presents a picture, so an edit alone does not redraw it. The meters of [the volume](../volume/index.en.md#the-meters) move once a frame, as the machine delivers its sound.

A panel writes only what has changed. A selection being dragged across a dump survives the machine running underneath it.
