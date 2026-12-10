---
title: Examples
description: Six machines to copy into a page, each set out with the panels for one task, and how each looks once it runs.
order: 3
---

Each example is a `<colophon-debugger>` to put in [a page](../page/index.en.md#a-whole-page) in place of the one there. Each picture is drawn by the debugger's own tests from the markup beneath it, so what it shows is what that markup builds.

The first example needs no files. The others start from files you supply, named `game.sna`, `game.noi`, `game.dsk` and `game.tzx` here: rename yours, or change the names in the markup. The pictures show Abduction, the game the debugger is tested with. Its snapshot and its names are in the debugger's repository, as `src/public/abduction.sna` and `src/public/abduction.noi`.

## A machine with no files

![A CPC 6128 at the BASIC prompt it boots to, with the controls, the monitor and the Z80.](basic@2x.png)

```html
<colophon-debugger machine="cpc6128">
  <colophon-controls></colophon-controls>
  <colophon-monitor></colophon-monitor>
  <colophon-z80></colophon-z80>
</colophon-debugger>
```

A machine given no `snapshot` boots its firmware: a CPC to BASIC, a Spectrum 48K to its prompt, and a +2 to its menu. Click the monitor and type a line of BASIC, then stop the machine with the controls and step through the firmware running it.

## A game and its names

![A CPC 6128 stopped in Abduction: the controls, the monitor, the disassembly at the processor's address, the Z80's registers, the breakpoints and the names.](game@2x.png)

```html
<colophon-debugger machine="cpc6128" snapshot="game.sna" symbols="game.noi">
  <colophon-controls></colophon-controls>
  <colophon-monitor></colophon-monitor>
  <colophon-disassembly lines="16"></colophon-disassembly>
  <colophon-z80></colophon-z80>
  <colophon-breakpoints></colophon-breakpoints>
  <colophon-symbols lines="16"></colophon-symbols>
</colophon-debugger>
```

The machine starts from `game.sna`, and every panel that shows an address writes it with the names `game.noi` gives. [The symbols page](../symbols/index.en.md#the-files-it-reads) lists the files of names the debugger reads. Press the right button on a line of the disassembly to set a breakpoint, run with the controls, and step from where it stops.

## A screen in two parts

![A CPC 6128 in Abduction with the score and the playfield each read as a screen of its own, beside the Gate Array and the CRTC.](split@2x.png)

```html
<colophon-debugger machine="cpc6128" snapshot="game.sna" symbols="game.noi">
  <colophon-controls></colophon-controls>
  <colophon-monitor></colophon-monitor>
  <colophon-cpc-screen
    label="Score"
    base="&8000"
    width="100"
    height="40"
    rasters="2"
    mode="0"
  ></colophon-cpc-screen>
  <colophon-cpc-screen
    label="Playfield"
    base="&C000"
    width="102"
    height="160"
    mode="0"
  ></colophon-cpc-screen>
  <colophon-gate-array></colophon-gate-array>
  <colophon-crtc></colophon-crtc>
</colophon-debugger>
```

Abduction keeps its score at `&8000` and its playfield at `&C000`, and reprograms the CRTC partway down each frame to show both. The monitor shows the picture the machine makes. Each [`<colophon-cpc-screen>`](../screen/index.en.md) reads one of the two regions on its own, in its own width and height. The Gate Array and the CRTC show the inks and the registers the split is made with.

## A Spectrum and a tape

![A ZX Spectrum 48K at its prompt with game.tzx in the deck, its tape panel and its ULA.](tape@2x.png)

```html
<colophon-debugger machine="spectrum48">
  <colophon-deck src="game.tzx"></colophon-deck>
  <colophon-controls></colophon-controls>
  <colophon-monitor></colophon-monitor>
  <colophon-tape></colophon-tape>
  <colophon-ula></colophon-ula>
</colophon-debugger>
```

The deck holds `game.tzx` from the start. A Spectrum cannot start its own tape, so you start it:

1. Click the monitor, type `LOAD ""` and press Enter. On a 48K, `J` types `LOAD`, and Control with `P` types a quote, since [Control is SYMBOL SHIFT](../spectrum.en.md#the-keyboard).
2. Press ▶ on [the tape panel](../tape/index.en.md).

## A disc

![A CPC 6128 listing a formatted disc in drive A, with its drawers, the drive, the track under its head and the controller.](disc@2x.png)

```html
<colophon-debugger machine="cpc6128">
  <colophon-disc-interface>
    <colophon-disc-drive unit="0" src="game.dsk"></colophon-disc-drive>
    <colophon-disc-drive unit="1"></colophon-disc-drive>
  </colophon-disc-interface>
  <colophon-controls></colophon-controls>
  <colophon-monitor></colophon-monitor>
  <colophon-disc></colophon-disc>
  <colophon-drive unit="0"></colophon-drive>
  <colophon-track unit="0"></colophon-track>
  <colophon-upd765></colophon-upd765>
</colophon-debugger>
```

Drive A holds `game.dsk` from the start. Type `cat` and press Enter to list it, or `run"` and a program's name to run it. [The discs panel](../disc/index.en.md) puts discs in and takes them out. The drive, the track and the µPD765A show each read as it happens.

## A player for a telephone

![A CPC 6128 in Abduction on a telephone's screen: the monitor above, the stick and the two buttons beneath.](phone@2x.png)

```html
<colophon-debugger machine="cpc6128" snapshot="game.sna">
  <colophon-monitor zoom="0.8"></colophon-monitor>
  <colophon-cpc-joystick></colophon-cpc-joystick>
</colophon-debugger>
```

A CPC's monitor is 384 pixels across at `zoom="1"`, not counting the panel's border. That is wider than most telephones, so this one asks for `0.8`. The page needs the viewport line in its head, or a telephone lays it out at a desktop's width:

```html
<meta name="viewport" content="width=device-width, initial-scale=1" />
```

[The touch joystick](../joystick/index.en.md) is joystick 0 under the thumbs. A gamepad needs no panel, and a keyboard can hold the joystick too, as [the CPC](../cpc.en.md#the-joysticks) sets out.
