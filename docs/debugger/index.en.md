---
title: The debugger
description: The panels the debugger is made of, what they share, and why none of them is built into the machine.
order: 4
---

The debugger is not one element but a collection of them, each watching one part of the machine, and one more around them all: `<colophon-debugger>`, which builds the machine — [a CPC](../cpc.en.md) or [a Spectrum](../spectrum.en.md) — holds it, and holds [the names](#the-names-a-program-was-written-with) the program was written with. Every panel here is placed inside it and finds it by looking upward. Keep the panels a game under study asks for and discard the rest — [a whole page](../index.en.md#carrying-it-into-a-page) is set out with the two files that carry the debugger, and it is meant to be copied and cut down.

```html
<colophon-debugger machine="cpc6128" snapshot="game.sna">
  <colophon-controls></colophon-controls>
  <colophon-monitor zoom="1.5"></colophon-monitor>
  <colophon-z80></colophon-z80>
</colophon-debugger>
```

## The panels

- [The monitor](monitor.en.md) — the picture as a tube would present it.
- [The volume](volume.en.md) — the machine turned up or down, and a meter for each channel it sounds.
- [The CPC's screen](screen.en.md) — any region of a CPC's memory read as though it were a screen.
- [The controls](controls.en.md) — run, stop, and moving the machine either way by a grain, under the rule they all obey.
- [The Z80](z80.en.md) — the processor's registers, flags and interrupt state.
- [The CRTC](crtc.en.md) — the 6845 counting out a CPC's frame.
- [The ULA](ula.en.md) — the one chip that counts out a Spectrum's, and paints it.
- [The Gate Array](gate-array.en.md) — the inks, the mode, the ROMs and the interrupt counter.
- [The keyboard](keyboard.en.md) — the matrix as the machine reads it, both joysticks among its switches, each the reader's to hold.
- [The CPC's joystick](joystick.en.md) — joystick 0 drawn under the thumbs, for a screen that is touched and has neither keys nor a pad.
- [The disassembly](disassembly.en.md) — bytes read back as instructions, following the program counter or fixed where a reader puts them.
- [The memory](memory.en.md) — the bytes themselves, as the processor sees them or as the banks hold them.
- [The memory overview](memory-overview.en.md) — the whole of the memory at once, and what the processor has just written, read and executed in it.
- [The symbols](symbols.en.md) — the names a program was written with, set against the addresses it runs at.
- [The breakpoints](breakpoints.en.md) — the marks a reader sets on the memory, and the machine that stops itself on reaching one.
- [The profile](profile.en.md) — the machine's recent past cut into the passes of the program's own loop, the calls to a routine, or the stretches between two instructions, set side by side.
- [The discs](disc.en.md) — the two drawers, what goes into them, and what comes back out.
- [The drive](drive.en.md) — the motor, the head, and the lines a controller reads.
- [The µPD765A](upd765.en.md) — the controller: the handshake, the command in flight, and what it ended with.
- [The track](track.en.md) — the medium under the head, sector by sector.
- [The tape](tape.en.md) — the deck a tape goes into, and who turns the reel in it.

One page here answers to no element: [the record](record.en.md) is the machine's own recent past, which the controls move through and which the screen and the memory reach into to say where a byte came from.

## Where the panels stand

A panel stands on its spot: its own `left` and `top`, written in its style as CSS writes them and measured from the debugger's corner in `rem`, the unit its gap and padding are kept in. A panel given no spot is set in a row below those that have one, wrapping at the debugger's edge, and stays in that row until a panel is moved; then every panel is set where it stands.

```html
<colophon-debugger machine="cpc6128">
  <colophon-controls style="left: 1rem; top: 1rem"></colophon-controls>
  <colophon-monitor style="left: 1rem; top: 9rem" zoom="1.5"></colophon-monitor>
  <colophon-z80 style="left: 40rem; top: 1rem"></colophon-z80>
  <colophon-disassembly></colophon-disassembly>
</colophon-debugger>
```

Nothing covers anything. Panels are settled in the order of their spots, top to bottom and then left to right, and each stands on its spot unless one settled before it would cover it; then it makes way, down or right, whichever is the shorter way out, and goes back to its spot once there is room for it again. So a panel that grows — a deeper listing, a larger zoom, longer lines — moves what stands after it, and is moved by what stands before it. Making way changes no spot, so a page that grows and shrinks again is the page it was. The debugger's `gap` is how far apart the panels keep, and its `padding` how far in from its edge.

A panel is moved by its heading. Dragged, it follows the pointer and whatever it would cover makes way for it; let go, it stands there, and whatever made way stays where it went. Within 16 pixels of lining up with the debugger's left or top edge or with another panel — edge on edge, or a gap apart — it is drawn onto the alignment, and a line marks it: white where the alignment holds once the panel is let go, red where it does not, because the panel would land elsewhere or what it lines up with would make way for it. A press that does not move is only a click, and a control in a heading is still a control.

`Close`, at the foot of every panel's [menu](#options-in-the-heading), takes the panel away. It takes the reading and not the hardware: a drive whose panel is closed is still connected, and its disc is still in it. Whatever made way for the closed panel goes back to its spot. A panel moved or closed on a page written by hand stays so until the page is loaded again; [a session](../sessions.en.md) keeps it.

## The names a program was written with

What the debugger knows of the program, and the machine does not, is held by `<colophon-debugger>` beside the machine it builds. Today that is the names the program was written with, read from the file its `symbols` attribute names, and every panel inside draws on the same names; a debugger with no file named has panels that know no names, and is otherwise the same page.

```html
<colophon-debugger machine="cpc6128" snapshot="game.sna" symbols="game.noi">
  <colophon-disassembly></colophon-disassembly>
</colophon-debugger>
```

| Attribute | Default | Read                                                                                                                                                                                                                          |
| --------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `symbols` | —       | A file of named addresses, fetched relative to the page, under which the program can be read back. [Which dialect it is in](symbols.en.md#the-files-it-reads) is settled by the file itself rather than by what it is called. |

The names belong to the program and not to the board, so a machine rebuilt keeps them, and they are read apart from it: `symbols` changed on a living page leaves the machine running. Once the file is read the debugger announces `symbols:ready`, and every panel inside is built again around the new names. A file that cannot be read as names is refused by name with `symbols:failed`, whose `detail` is the error, and the panels go on without names.

## Nothing is added to the machine

A debugger usually works by putting apparatus inside the thing it is measuring. This one does not, because it does not have to. The machine is a step function whose every chip is a plain structure anyone may read, and the bus is the value each tick already returns. There is nothing to install and nothing to switch on: the panels read what is there anyway, and a machine with no panels watching it is the same machine running at the same speed.

The breakpoints are the one exception, and they prove the rule's shape: a trap the reader arms is observation policy, so it lives in the debugger's run loop and never in a chip. The machine's own step is untouched, and with nothing armed and no [break instruction](controls.en.md#the-mark-the-program-carries) honoured the loop skips every check, so a machine nobody is trapping still runs at the hardware's own speed.

That is why the apparatus stands out here rather than in there, and why these elements are observers and not features of the emulator. [A machine fact belongs in the machine and observation policy belongs in the host](../../emulator/observation.en.md#the-rule) is the rule the machine was built to, and this page is one thing that rule makes possible. A page of panels is one thing that can be built on a machine like that. A command line drawing a map of every write the boot made is another, and neither needs to know the other exists.

It also means the panels follow the chips rather than the machine. The processor, the 6845 and the memory are watched by elements that know only their own chip, which is what let [the Spectrum](../spectrum.en.md) arrive with the processor, the memory, the disassembly and the breakpoints already watching it, none of them edited.

The disc is where that shows most plainly, because a disc is three things and not one: the medium, the drive that turns it, and the controller that reads it. [None of the three names a machine anywhere in its code](../../emulator/core.en.md), so each gets a panel of its own and all three would go into a second machine as they are. Only [the drawers](disc.en.md) are the machine's, because putting a disc into a drive is a thing the board does.

## What every panel does the same way

Every panel draws on the machine's own events rather than on a clock of its own, and writes only what has changed. A selection being dragged across a dump and a value half typed into a field both survive the machine running underneath them.

A panel also follows its attributes: change one on a living page and the panel rebuilds itself around the new value, letting go of anything the old value meant — a selection over it, a focus within it. The page is the state, and it stays true when edited as easily as when it was declared. An attribute is a reader's choice that changes at a reader's pace; a value that moves with the machine is the machine's, and never an attribute's.

A value the reader can change is a form control, and the platform carries the editing. A change reaches the machine when the control says it is committed and at no other moment, so a half-typed value is never written and a value the control refuses is never written either. A field holding focus is left alone by the redraw. Escape returns a panel to what the machine holds, committing nothing.

None of this is done by the panel itself, which is the reason it can be relied on: it is what a form does.

## What has changed

[The Z80](z80.en.md), [the CRTC](crtc.en.md), [the Gate Array](gate-array.en.md), [the ULA](ula.en.md), [the µPD765A](upd765.en.md), [the drive](drive.en.md) and [the memory](memory.en.md#the-marks) light what has changed. A value that is not what it was before the machine last moved is written in amber: after a step, what the step changed; while the machine runs, what changed between the last two redraws. A value a reader writes lights like any other, being no longer what it was. The light holds through every redraw made where the machine stands — a mark armed, a second value typed — and goes out when the machine moves again and leaves the value as it found it.

The light is a comparison of what a panel showed with what it shows, and no record of writes. A register written with the value it already held stays dark, and so does one changed and put back between two moves. A counter the machine advances by itself is lit by the same rule, and its light says little; one left dark says more, having come back to where it stood. A field holding focus keeps what is being typed into it, and is lit or dark for the value the machine holds beneath.

A run is redrawn as it goes, so one that stops on a mark lights only what changed since its last redraw, and [a step over a call, or a step out](disassembly.en.md#stepping), is such a run. A machine told to stop [finishes the instruction it is in](controls.en.md#between-instructions), which is a move like any other: what is lit then is what the end of that instruction changed, and seldom anything more.

## Two registers, and what they mean

The panels are written in two weights, and the difference carries meaning rather than emphasis.

Full white is where the machine is standing and what the program itself declares: the instruction under the program counter, a byte that is not zero, a name its author wrote down. Dim is everything the debugger works out for itself and everything a reader scans past — the decoding of an instruction, the arithmetic that says how far past a name the counter has got, the addresses down the side of a dump.

So a name a symbol file gives an address is written in white and reads as the program's own word, while the same panel's account of where the counter is standing inside that routine is written dim. Both are true; only one of them was written by a person.

Red is the third voice, and it is the reader's: a breakpoint armed on an address, the mark that fired. It is neither the machine's state nor the program's word but an intention laid over both, and it is the one colour on the page that is meant to shout.

Amber is the fourth, and it speaks of time: [a value that is not what it was before the machine last moved](#what-has-changed), in [the controls](controls.en.md) a machine standing behind the present, and, where a choice would build the machine again, the words that say so.

## The right button

The right button on anything a panel shows asks what may be done with it, and each panel answers for its own items with a list of actions: it knows what they are, which nothing outside it does. A byte in the memory knows it is an address; a name in the symbols knows the address it stands for.

What a panel offers falls into two kinds. Some of it belongs to the machine — a breakpoint is set on the machine and stays set whether or not any panel lists it — and a panel offers those directly. The rest belongs to another panel, which alone knows how to do it, and that panel is offered by name: one action for each such panel standing in the same machine, under its label, so that a reader sending an address to [the memory](memory.en.md#moving) chooses which dump receives it, and only that one moves. A page that has not been given the panel that would answer simply sees nothing offered, which is the honest result: there is no view there to move.

What answers is not a panel either. The list of actions and the breakpoint form are [the debugger's own](../cpc.en.md#what-it-brings-with-it) rather than any panel's, so the road from a byte to a mark is open on every page, however few panels it was given.

Nothing is offered by the right button alone. Every one of them can be reached another way, so the menu is a shortcut and never the only road.

The list opens with its first action under the keyboard. The arrows move between its actions, `Home` and `End` go to the first and the last, `Enter` takes the one standing and `Escape` closes the list having taken none.

## Options in the heading

A panel's options ride in its heading rather than in its body, where they would cost it height and move whatever stands beneath it. What stands in that heading in the open and what is folded behind the three dots at its right is settled by one question: whether a reader must see it while working.

The heading carries what must be seen. A control that acts on what a panel holds stays with what it holds — the pencil and the cross beside a mark, the `+` that makes one, which is the same control for a mark that does not exist yet; the funnel above the symbols, because a narrowed list must say it is narrowed, and the count beside the heading says it alongside. Everything else is behind the dots: what sets how a panel reads, and what a panel does with itself. Every panel carries them, because every panel can at least be closed.

What stands behind the dots is not a list of commands but the panel's own controls, written as the controls they are: a circle takes one of the choices, a square takes any of them, and a field takes a value the platform refuses if it is wrong. A menu closed on a value half typed or refused lets it go, and the field shows what the panel holds again: Escape commits nothing, and a click elsewhere commits what the field holds, as leaving any field does.

The recorder is the case that proves the rule. A recorder that is not recording is a possibility rather than a fact, so it waits behind the dots and takes no room in a heading it would sit inert in for as long as the page is open. A recorder that is recording is a fact, so the dots themselves turn red and stay red until it stops. What must be seen is seen without opening anything, and what must be reached is one press away.

Most of what stands there is an attribute, and where it is, setting it in the menu and writing it into the page are one act arriving by two roads: a panel tuned by hand still describes itself, and can be read back off the element exactly as it was declared. The rest is the panel's own and belongs nowhere else — how a listing is read, the act of beginning a recording. That is what separates these options from [the right button](#the-right-button), which is always a shortcut and never the only road.

Some options a panel can follow where it stands, and some remake it. A zoom or a view moves the picture without disturbing anything around it, and the menu stays open under the reader's hand. A geometry builds the panel again around the new numbers — a new reading of memory, a new canvas — and the menu goes with it. A menu that closes is therefore not a lapse but the panel saying which of the two just happened.
