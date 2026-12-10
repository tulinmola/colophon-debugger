---
title: The monitor
description: The picture as a tube would present it, cropped to the window the emulator's own screenshots are cut to.
order: 10
---

`<colophon-monitor>` shows what the monitor showed: the beam's output as a tube presents it, borders and all. Nothing in it is a reconstruction of what a program meant to draw. It is the picture that left the machine.

![The monitor at zoom 1 with Abduction in play: a portrait and three small figures on a dashed track along the top, a boy walking on magenta and purple hills under a pastel blue sky of stars, planets and a banana, and the grey border beneath.](monitor@2x.png)

```html
<colophon-monitor zoom="1.5"></colophon-monitor>
```

| Attribute | Default | Read                                                                                                                                    |
| --------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `zoom`    | `1`     | Scales the picture on the page, as [every zoom](../panels/index.en.md#zoom) does. It changes neither what is drawn nor what is recorded |

The panel is headed `Monitor`. It redraws each time the machine presents its picture, as [what a panel costs](../panels/index.en.md#what-a-panel-costs) sets out.

## The options

| Option   | What it does                                                          |
| -------- | --------------------------------------------------------------------- |
| `Zoom`   | Sets `zoom`, which is [followed in place](../panels/index.en.md#zoom) |
| `Record` | Starts and stops [a recording](#recording)                            |

## Recording

The monitor records its picture as [every recording](../panels/index.en.md#recording) does. A recording is the size of the picture at `zoom="1"`, as the table [below](#the-window) gives it.

## The window

The window belongs to the machine and not to this panel. The panel asks the machine for it and crops to what it is told.

| Machine      | The beam sweeps | The window | Cut at              | Presented at `zoom="1"` |
| ------------ | --------------- | ---------- | ------------------- | ----------------------- |
| CPC          | 1024 by 312     | 768 by 272 | 208 across, 34 down | 384 by 272              |
| Spectrum 48K | 448 by 312      | 352 by 264 | 72 across, 24 down  | 352 by 264              |
| Spectrum +2  | 456 by 311      | 352 by 264 | 82 across, 23 down  | 352 by 264              |

None is a framing choice. Each is the window [the emulator crops its own screenshots to](../../emulator/command-line.en.md#the-picture). So a picture on the page and a picture written on the command line can be laid over one another and compared pixel for pixel.

- **A CPC's raster is sixteen samples to the microsecond.** Its canvas is presented at half its width, two samples to a displayed pixel.
- **A Spectrum's raster is two samples to a T-state,** and already four by three. Its canvas is presented at its own size.

The stylesheet turns smoothing off either way, so `zoom` enlarges without blurring.
