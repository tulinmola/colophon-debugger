---
title: The breakpoints
description: The breakpoints a reader sets on the memory, and the machine that stops itself on reaching one.
order: 14
---

Watching a machine run is one half of debugging; the other is arranging to be there when something happens. `<colophon-breakpoints>` lists the breakpoints the machine stops itself on: the reader's own, and the ones [stepping](#breakpoints-that-serve-once) sets on the reader's behalf. The running machine stops on reaching one and hands the page back, with every panel already showing that moment.

![The breakpoints panel headed Breakpoints (4): an execute breakpoint at &022B on _game_step, written in red as the one that fired; a write breakpoint from &2C15 to &2C34 named Entities; an execute breakpoint at &3196 on _player_behavior; and a disabled read breakpoint from &BFE2 to &BFE9 with an open circle.](breakpoints@2x.png)

```html
<colophon-breakpoints lines="8"></colophon-breakpoints>
```

| Attribute | Default | Read                                                                                        |
| --------- | ------- | ------------------------------------------------------------------------------------------- |
| `lines`   | `8`     | How many breakpoints are in view at once. The list keeps this height however many it holds. |

| Option  | What it does                                                    |
| ------- | --------------------------------------------------------------- |
| `Lines` | Holds `lines`. The panel is built again at the height asked for |

The option is in [the options menu](../panels/index.en.md#the-heading-and-its-options) every panel has.

## The three kinds

| Kind      | Watches                                     | The machine stops                    |
| --------- | ------------------------------------------- | ------------------------------------ |
| `execute` | The program counter arriving at the address | Before the instruction there has run |
| `read`    | The address read as data                    | After the instruction that read it   |
| `write`   | The address written                         | After the instruction that wrote it  |

An execute breakpoint stops the machine on the moment just ahead of the instruction. A read or a write breakpoint lets the instruction finish, because the machine [stops only between instructions](../controls/index.en.md#between-instructions).

A read means a read of data: a byte copied, compared or summed. Fetching an instruction is the machine's own step, and never fires a read breakpoint, for its operands as well as its opcode. So a read breakpoint on a routine fires only where a program reads the routine's bytes as data.

A program can also carry its own breakpoint, a `BRK`, which this panel does not list: [the controls](../controls/index.en.md#break-instructions) set it out.

## Setting one

The `+` in the heading opens the form. Escape or Cancel abandons it, and Add commits it.

![The New breakpoint form: an empty At field holding the focus, an empty To field, Kind set to execute, an empty Label field, and the buttons Cancel and Add.](form@2x.png)

| Field   | Takes                                                                                                              |
| ------- | ------------------------------------------------------------------------------------------------------------------ |
| `At`    | A name or an address, [as below](#what-at-takes).                                                                  |
| `To`    | The last address of a span, in hex. One breakpoint from `&BFE2` to `&BFE9` watches every byte of a buffer at once. |
| `Kind`  | `execute`, `read` or `write`, as [above](#the-three-kinds).                                                        |
| `Label` | The reader's own word for the breakpoint, shown in the list in place of the name the symbols would offer.          |

When a breakpoint over a span fires, its row is written in red like any other. The panel does not say which byte of the span was touched.

[A byte in the memory](../memory/index.en.md#what-can-be-done-with-a-byte) opens the same form with its address already filled in. It does so whether or not this panel is on the page. The form belongs to [the debugger](../machine/index.en.md#what-belongs-to-no-panel), and the breakpoints belong to the machine. This panel only lists them.

### What At takes

`At` reads a word in this order:

- **A word that begins with `&`** is an address, in hex.
- **Any other word** is looked up among [the symbols](../symbols/index.en.md) first, with or without the underscore a compiler prefixes.
- **A word no name matches** is read as an address if it is one to four hex digits, as `C000` is.

So a word that is valid hex is never refused, and a name that is also valid hex, such as `add`, is read as the name where the symbols hold one. The form refuses any other word as an unknown name. It also refuses a span that ends before it begins.

## The list

The heading counts the breakpoints, as `Breakpoints (4)`. Each row holds one:

| Part          | What it is                                                                                                                |
| ------------- | ------------------------------------------------------------------------------------------------------------------------- |
| The circle    | Whether the breakpoint is armed. It is a control: unchecking it keeps the breakpoint in the list without watching for it. |
| The addresses | The address, or the first and last of a span.                                                                             |
| The name      | The `Label`, or else the name the symbols give the address.                                                               |
| The kind      | `execute`, `read` or `write`.                                                                                             |
| ✎             | Opens the breakpoint in the form again, every field of it. What is saved takes the old one's place.                       |
| ×             | Removes the breakpoint.                                                                                                   |

## When one fires

The machine stops itself. Every panel reads the stopped machine as after any other stop: a disassembly that follows the processor shows the instruction it stopped on, and the registers hold that moment. The breakpoint that fired is written in red in this panel until the machine moves again.

Stopping and resuming keep their ordinary meanings. A resumed machine steps off an execute breakpoint before watching for it again. So ▶, after an execute breakpoint has fired, goes on with the program instead of stopping at the same address again.

## Breakpoints that serve once

[Stepping over a call or a repeating instruction, or out of a call](../disassembly/index.en.md#stepping), sets a breakpoint of its own. It is an execute breakpoint on the instruction the machine is to stop at. Its `Label` is `after` and the address of the instruction it waits after, as `after &4000`.

It is listed, armed and removed like any other, and differs in one thing. The stop it makes is its last, and it is removed the moment it has made it.

It stops the machine the first time its instruction runs, which need not be the time the reader meant. A routine that reaches the same call again from inside can arrive there before the call being stepped over has returned.

One still in the list was not reached. It may be that:

- **The call did not come back to the instruction after it.** A CPC's firmware restarts are followed by bytes of their own, and a Spectrum's calculator by a run of them. A routine may also throw its return address away.
- **Something else stopped the machine first:** another breakpoint, or the reader.
- **The reader disarmed it.**

It waits to be reached or removed like the rest. Changed with ✎, it becomes the reader's own, and stays.

## What it costs

Nothing, until one is armed. The checks are in the debugger's own run loop, not in any chip. With no breakpoint armed and [break instructions](../controls/index.en.md#break-instructions) off, the loop skips them entirely. A machine with nothing to watch for runs at the hardware's own speed, and the emulator underneath carries nothing for them.
