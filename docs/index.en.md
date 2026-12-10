---
title: The debugger and its machines
description: The debugger that reads a running machine, the CPC and the Spectrum it builds, and the two files that carry it into any page.
order: 2
---

A colophon is written to be read, and a machine is meant to be watched. The debugger is where the emulator is put on a page, so that the account of a game and the game itself can be held against each other.

It builds a machine, runs it at the speed the hardware ran, and lets a reader stop it between instructions and ask what it holds: the registers, the bytes, the counters of the chip drawing the picture, and the picture itself. [The panels](debugger/index.en.md) are set out one by one with what each reads, and [the sessions](sessions.en.md) let a reader stand them around a machine without writing a page.

There are two machines: [a CPC](cpc.en.md) and [a Spectrum](spectrum.en.md). One element builds either, and its `machine` attribute names the board, because a machine is a board with particular chips soldered to it and whatever builds one has to know which. The panels know only their own chip, so they watch either machine without being told which they are in. What is fitted to a machine and connected to it, and the discs and tapes put into that, are [the hardware](hardware.en.md), written as elements of their own even where they came in the machine's case.

## Carrying it into a page

The debugger travels as two files, each pinned to a version that cannot change under the link: a stylesheet that dresses the page, and a module that carries the machine. A whole page is those two lines and the elements arranged beneath them.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>A machine under study</title>
    <link
      rel="stylesheet"
      href="https://cdn.jsdelivr.net/npm/colophon-debugger@0.9.0/dist/colophon-debugger.css"
    />
    <script
      type="module"
      src="https://cdn.jsdelivr.net/npm/colophon-debugger@0.9.0/dist/colophon-debugger.js"
    ></script>
  </head>
  <body>
    <colophon-debugger machine="cpc6128" snapshot="game.sna">
      <colophon-deck></colophon-deck>
      <colophon-disc-interface>
        <colophon-disc-drive unit="0"></colophon-disc-drive>
        <colophon-disc-drive unit="1"></colophon-disc-drive>
      </colophon-disc-interface>
      <colophon-controls></colophon-controls>
      <colophon-monitor zoom="1.5"></colophon-monitor>
      <colophon-volume></colophon-volume>
      <colophon-z80></colophon-z80>
      <colophon-disassembly></colophon-disassembly>
    </colophon-debugger>
  </body>
</html>
```

The stylesheet dresses the page and not only the elements: it resets the document and sets the body's colour and type — Inter for words and JetBrains Mono for figures, both carried inside it in their Latin letters, so that no font is fetched from anywhere else — which is why the page above holds nothing else. Given no spot of their own, the panels stand in a row that wraps at the debugger's edge; how a page sets each one where it wants it is set out under [where the panels stand](debugger/index.en.md#where-the-panels-stand).

The machine is heard as it runs, once its reader has pressed something on the page; until then a notice in the corner of the window asks for a press, and `muted` on the debugger keeps it quiet. [When it is heard](cpc.en.md#when-the-machine-is-heard) is set out with the CPC's sound.

That page builds a CPC; a Spectrum is the same shape with `machine="spectrum48"` and [a deck and no disc interface](spectrum.en.md).

The rest is files standing where the page looks for them.

```
index.html          the page above
game.sna            fetched beside the page
```

The snapshot is named by the `snapshot` attribute and fetched relative to the page, and a disc image [a drive](hardware.en.md) names is fetched the same way. A file may be written into the page instead, as a `data:` URL with its name after the `#` — `data:application/octet-stream;base64,…#game.sna` — which is how [a session's page](sessions.en.md#a-session-as-a-page) carries its own. The firmware is not the page's to serve: the reader's own browser fetches it from the copies the debugger names, checks it and keeps it, as [the CPC](cpc.en.md#the-firmware) sets out. Which machine's firmware is fetched follows from `machine`, and AMSDOS is fetched alongside it wherever a disc interface is fitted, as one is in the page above.

Nothing is asked of the server but to hand files over, and any static server will do. The page must be served over HTTPS or from `localhost`, or opened from the filesystem, since only there will the browser check the firmware, and a page that limits where it connects must let it reach `raw.githubusercontent.com`, where the copies stand. A page opened straight off the filesystem cannot count on fetching the files beside it, so one that names its files by path needs a server; one that holds them inside itself opens from the filesystem as it is, and fetches nothing but the debugger and the firmware.

While the version begins with a zero, any release may break what the last one promised. Pin the exact version.
