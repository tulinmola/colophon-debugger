---
title: The Z80
description: The processor's registers, flags and interrupt state, every one of them editable but the line the machine's video chip drives.
order: 16
---

`<colophon-z80>` shows [the processor](../../emulator/machine.en.md#the-processor): its registers in pairs with the shadow set beside them, the flags bit by bit, and the state that decides what it does when an interrupt arrives.

![The Z80 after one step, a CP (HL) at &297B. PC &297C and R &54 are written in amber, and every other register in white. AF holds &0042, and the flags Z and N are set.](z80@2x.png)

```html
<colophon-z80></colophon-z80>
```

It has no attributes of its own.

| Shown                     | Read                                                                                                                                                                                               |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AF` `BC` `DE` `HL`       | Each pair as its two halves, with the shadow set alongside                                                                                                                                         |
| `F`                       | The eight flags: `S` sign, `Z` zero, `Y` bit 5, `H` half carry, `X` bit 3, `P` parity or overflow, `N` add or subtract, `C` carry. `Y` and `X` are undocumented, and a program can still read them |
| `IX` `IY`                 | The index registers, each as its two halves                                                                                                                                                        |
| `SP` `PC`                 | The stack pointer and the program counter                                                                                                                                                          |
| `I` `R`                   | The interrupt vector and the memory refresh counter                                                                                                                                                |
| `WZ`                      | The internal address latch the datasheet never named and everyone calls MEMPTR                                                                                                                     |
| `IM` `IFF1` `IFF2` `HALT` | The interrupt mode, the two flip-flops, and whether the processor is stopped on a `HALT` waiting for an interrupt                                                                                  |
| `INT`                     | The interrupt line. It belongs to the machine's video chip, a Gate Array or a ULA, so it is shown and never set                                                                                    |

A register, a flag or a state [that has changed](../panels/index.en.md#what-has-changed) is lit, so a step shows what its instruction did. A flag keeps its two tones when lit, the brighter where it is set. `PC` and `R` change with almost every instruction, so they are lit after almost every step.

## Editing

Every value but the interrupt line is a field or a checkbox a reader can change, on the terms [every panel](../panels/index.en.md#values-a-reader-can-change) sets out. Filling the high half of a pair moves to the low half, so a full address is typed straight through.
