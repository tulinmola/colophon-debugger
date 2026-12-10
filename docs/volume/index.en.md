---
title: The volume
description: The panel where a reader turns a machine up or down, with a meter for each channel it sounds.
order: 12
---

Every machine is [heard by itself](../machine/index.en.md#the-sound), with nothing placed inside it. `<colophon-volume>` is where its reader turns it up or down: a fader for the debugger's `volume`, and a meter for each channel the machine sounds.

![The volume panel of a CPC: the fader at 0dB, and the Left and Right meters at their floor.](volume@2x.png)

```html
<colophon-debugger machine="cpc6128" volume="-12">
  <colophon-volume></colophon-volume>
</colophon-debugger>
```

It has no attributes of its own.

What it shows is the machine's, so any number of them may be placed in one machine, each showing the same sound. Its heading holds the name `Volume` and [the three dots](../panels/index.en.md#the-heading-and-its-options), and nothing more. The fader and the meters are in its body.

It is the volume of what the page plays. It is not [a CPC's own VOLUME control](../cpc.en.md#the-sound), which turns only a loudspeaker that is not heard here. [What each machine sounds through, and when it is heard](../machine/index.en.md#the-sound), is set out with the machine.

## The fader

The fader is in decibels, as an amplifier's is and as [MAME's](https://github.com/mamedev/mame/blob/3298f2373e/src/frontend/mame/ui/ui.cpp) and [RetroArch's](https://github.com/libretro/RetroArch/blob/98860742b6/config.def.h) are. Equal steps of a fader in plain amplitude are not heard as equal steps.

| `volume`                              | The fader is                      | It reads                               | Heard                   |
| ------------------------------------- | --------------------------------- | -------------------------------------- | ----------------------- |
| `-60` or below                        | At its foot                       | `Off`                                  | Silence                 |
| Above `-60`, up to `12`               | At the value                      | The value, as `−12dB`, `0dB` or `+6dB` | At that level           |
| Above `12`                            | At its head                       | The value as written                   | At the value as written |
| Any, with `muted`                     | At the value, and cannot be moved | `Muted`                                | Nothing                 |
| Any, on a page that cannot play sound | At its foot, disabled             | `Off`                                  | Nothing                 |

- **It takes effect when the fader is let go.** It eases into the new level over a few hundredths of a second. A change of level made at once is a step in the wave, and is heard as a click.
- **The fader writes the debugger's `volume`, and a page may write it too.** Either is followed at once. Nothing is rebuilt, and the sound and the meters carry on through the change.

`0` is the machine as it sounds. Full scale is 2.6V, above the loudest any machine makes:

- **A 48K's speaker** with both its bits set reaches 2.30V. Risen from silence, it overshoots by about a tenth on the way.
- **A +2's television** swings across less, [whatever its sources do](../../emulator/command-line.en.md#the-sound).
- **A CPC playing one channel alone** is quiet, about 18dB below full scale, as its socket is beside a modern recording. The fader's head, `+12dB`, lifts it to 6dB below.

Above `0` a loud machine can be lifted past full scale, where the reader's speakers clip it. The meters read before the volume, and do not show it.

## The meters

A meter is under the fader for each channel the machine sounds: `Left` and `Right` for a CPC, and one `Mono` for a Spectrum.

- **They read before the volume,** so a machine turned down, or turned off, is still seen to sound.
- **They read after the direct current is blocked,** so a level held still reads nothing, as it is heard as nothing.
- **They read from −60dB to full scale.** They rise at once and fall back 20dB in 1.7 seconds, as the digital peak meter of [IEC 60268-18](https://en.wikipedia.org/wiki/Peak_programme_meter) does.
- **They move once a frame,** as the machine delivers its sound.
- **They drop to the floor at once** when the machine stops, or anything else silences it. There is nothing after the last frame to let them fall.
