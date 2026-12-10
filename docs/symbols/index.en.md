---
title: The symbols
description: The names a program was written with, set against the addresses it runs at.
order: 24
---

A program is written in names and runs as addresses. Whatever turned the one into the other wrote down what it had done, and this panel is that note read back. `<colophon-symbols>` lists every named address the debugger holds, in the order they are in memory, and highlights the one the machine is inside.

![The symbols panel headed Symbols (22/506), the funnel holding draw. Twelve names are in view, from &173C _hud_drawMapSprite to &2191 _renderer_drawChar3, and the one at &1B5E is cut in the middle as _renderer_draw…rrainSpan_asm.](symbols@2x.png)

```html
<colophon-symbols lines="16"></colophon-symbols>
```

| Attribute | Default | Read                                                                                                                |
| --------- | ------- | ------------------------------------------------------------------------------------------------------------------- |
| `lines`   | `16`    | How many names are in view at once. The rest are scrolled to, and the panel keeps this height however few are left. |

[The options menu](../panels/index.en.md#the-heading-and-its-options) holds:

| Option                    | What it does                                                    |
| ------------------------- | --------------------------------------------------------------- |
| `Lines`                   | Holds `lines`. The panel is built again at the height asked for |
| `Read names from a file…` | Reads another file of names, [as below](#reading-another-file)  |
| `Forget them`             | Takes the file of names away, [as below](#reading-another-file) |

The names belong neither to the panel nor to the machine. They are [the debugger's](../machine/index.en.md#the-names-a-program-was-written-with), read from the file its `symbols` attribute names. Every panel that can use them draws on the same list, and [the disassembly](../disassembly/index.en.md#the-names) reads its listing back with them. A page with no symbol file may still place this panel, which then lists nothing and counts `(0)`.

## The files it reads

The debugger reads two kinds of file, and tells them apart by their content, not their names. Many assemblers write a `.sym` and no two write the same one, so each parser is shown the file and says whether it knows it. A file neither parser knows is refused, with its name in the refusal, rather than read as an empty list.

| File   | Written by                                           | What is read               |
| ------ | ---------------------------------------------------- | -------------------------- |
| `.noi` | sdld, SDCC's linker, for the NoICE debugger          | Every definition           |
| `.lst` | [vasm](https://sun.hasenbraten.de/vasm/), under `-L` | The symbols sorted by name |

The `.noi` is the command file sdld writes beside the map, which is what an SDCC build leaves behind, CPCtelera's among them. Each line is one definition and nothing else:

```
DEF _renderer_init 0x25C9
```

vasm's listing prints its symbols twice, once sorted by name and once by value. Only the first says what a symbol is:

```
Symbols by name:
AMARILLO                         E:001E EXP
wait_vblank_start                A:4000 EXP
MainSubsong0DisarkByteRegionEnd101  A:8000
wait_vblank_start               01:4000
```

A section number or an `A` means a place, and an `E`, an `R` or an `S` means a value. The table sorted by name is read, and never the one sorted by value, where a colour and a routine are listed side by side and nothing tells them apart.

## Reading another file

- **`Read names from a file…`** opens the browser's file picker on the `.noi`, `.lst` and `.sym` files the debugger reads. The file chosen is given to the debugger as `symbols` would name it: the names are read, and every panel is built again around them, while the machine runs on.
- **`Forget them`** is there while the debugger has a file of names. It takes the file away, and the panels go on without names.

A [session](../sessions/index.en.md) keeps whichever file was read last.

## What is left out

A linker and an assembler both name more than a program places in memory. Only the names of places are kept:

- **From a `.noi`, the areas are dropped.** The linker defines a start and a length for every area it lays out, and a length is a count, not a place. Read as an address, the code area's size would name whatever byte is at that number. So Abduction's file of 531 definitions arrives as 506 names.
- **From a vasm listing, the constants are dropped.** `AMARILLO` is the colour yellow and `ATTRIBUTE_TYPE_ROCK_STATIC` is zero, and neither is anywhere in memory. This is why the table sorted by name is the one worth reading.

## More than one name

Two names may share one address, such as a function and the alias beside it, or the C binding and the assembly entry point of one routine. Both are kept, and the list shows each on its own line. Where a single name must be shown, the first the file gave is taken.

## Narrowing the list

The funnel in the heading narrows the list to the names that hold what is typed beside it, anywhere in the name and in either case. The heading counts what the panel holds: `Symbols (506)` whole, `Symbols (22/506)` narrowed. Escape empties the field and brings the rest back.

The list keeps its height as it narrows, whether it holds five hundred names or one, so nothing placed below the panel moves with each keystroke. A name longer than its column of 28 characters is cut in the middle, keeping its head and its tail, and the whole name is on its title.

## What can be done with a name

The right button on a name offers `Add breakpoint…`, which opens [the breakpoint form](../breakpoints/index.en.md#setting-one) with the name's address already in it. It also offers to show that address in each [memory panel](../memory/index.en.md#moving) in the same machine, under its label.

## How far a name reaches

A symbol file names one byte and says nothing about how many follow it. Where a routine ends could only be guessed from where the next name begins, and the debugger does not guess. A name reaches 1,024 bytes past its own address and no further.

So the last name in a file does not reach into the firmware past the program. Past a name's reach the machine is inside no name, and the list highlights none.
