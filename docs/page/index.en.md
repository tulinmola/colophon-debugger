---
title: A page of panels
description: The two files that carry the debugger into any page, the files the page serves beside it, and how the panels are placed.
order: 2
---

The debugger travels as two files, each pinned to a version that cannot change under the link: a stylesheet that dresses the page, and a module that carries the machine. A whole page is those two lines and the elements arranged beneath them.

## A whole page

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

This page builds a CPC 6128 from `game.sna`, with a deck and a disc interface with its two drives. [The machine](../machine/index.en.md) sets out every attribute of `<colophon-debugger>`, and [the hardware](../hardware.en.md) the elements inside it. For a Spectrum, write `machine="spectrum48"` and leave out the disc interface. [The examples](../examples/index.en.md) are whole pages like this one, each set out for a task.

The stylesheet styles the whole page, not only the elements. It resets the document and sets the body's colours and type. It carries its own fonts, Inter for words and JetBrains Mono for figures, so the page fetches no font from anywhere else.

Pin the exact version. While the version begins with a zero, any release may break what the last one promised.

## The files beside it

```
index.html          the page above
game.sna            fetched beside the page
```

The page fetches its files relative to itself:

- the snapshot that `snapshot` names;
- a disc image that a drive's `src` names, and a tape that the deck's `src` names;
- the file of names that `symbols` names.

A file can also be written into the page as a `data:` URL, named after the `#` as [the machine](../machine/index.en.md#attributes) and [the hardware](../hardware.en.md#the-elements) set out. [A session exported as a page](../sessions/index.en.md#a-session-as-a-page) carries its files this way.

The page serves no firmware: [the machine](../machine/index.en.md#the-firmware) fetches it.

## Serving the page

The page must be in a secure context, because the browser checks the firmware with cryptography it gives only there:

| Served                             | Builds a machine                             |
| ---------------------------------- | -------------------------------------------- |
| Over HTTPS                         | Yes                                          |
| From `localhost`                   | Yes                                          |
| Opened from the filesystem         | Yes, but it cannot fetch the files beside it |
| Over plain HTTP from anywhere else | No                                           |

So a page that names its files by path needs a server, and a page that holds them as `data:` URLs opens from wherever it was saved. A page with a Content Security Policy must let it connect to `raw.githubusercontent.com`, where the firmware is fetched from.

To serve the folder on your own computer, run this in it, then open `http://localhost:8000/`:

```sh
python3 -m http.server
```

Any other static server does as well.

## Placing the panels

A panel given no spot is placed in a row with the others, wrapping at the debugger's edge. To place a panel where you want it, give it a spot: `left` and `top` in its style, in `rem`, measured from the debugger's corner.

```html
<colophon-debugger machine="cpc6128">
  <colophon-controls style="left: 1rem; top: 1rem"></colophon-controls>
  <colophon-monitor style="left: 1rem; top: 9rem" zoom="1.5"></colophon-monitor>
  <colophon-z80 style="left: 40rem; top: 1rem"></colophon-z80>
  <colophon-disassembly></colophon-disassembly>
</colophon-debugger>
```

Panels with a spot are placed on it. Panels without one are placed in a row below them. Once any panel is moved, every panel without a spot is given one where it is.

The debugger's CSS `gap` is how far apart the panels keep, and its `padding` how far in from its edge they are placed.

### Making way

Panels are settled in the order of their spots: top to bottom, then left to right. Each is placed on its spot unless a panel settled before it would cover it. Then it makes way, down or right, whichever is the shorter way out.

Making way changes no spot. A panel that grows moves the panels settled after it, and when it shrinks again, everything goes back to its spot.

A panel being dragged is settled before all the others, so it is placed where it is held and the rest make way around it. Once it is let go, each panel that made way keeps the spot it made way to.

![Two drawings of one page. Left, a disassembly held over a Z80 and a memory panel, with a monitor beside them. Right, once it is let go: the disassembly stays where it was held, the Z80 has moved right of it, the memory has moved below it, and the monitor has not moved.](making-way.svg)

### Moving and closing a panel

- **Drag a panel by its heading** to move it. Whatever it would cover makes way for it, as drawn above. A press that does not move is only a click.
- **Lines show alignment.** Within 16 pixels of lining up with the debugger's left or top edge, or with another panel's edge or gap, the panel snaps to it and a line shows it. The line is blue where the alignment will hold once it is let go, and red where it will not, in [the colours every panel uses](../panels/index.en.md#the-colours).
- **`Close`**, at the foot of every panel's options menu, takes the panel away. It takes the reading, not the hardware: a closed drive panel leaves the drive connected and its disc in it.

On a page written by hand, a moved or closed panel stays so until the page is loaded again. A [session](../sessions/index.en.md) keeps it. The debugger announces `arrangement:changed` each time, as [the machine](../machine/index.en.md#events) sets out.
