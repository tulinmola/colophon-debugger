---
title: The CPC's joystick
description: Joystick 0 drawn under the thumbs, for a screen that is touched and has neither keys nor a pad.
order: 26
---

`<colophon-cpc-joystick>` puts a CPC's joystick under the reader's thumbs. A telephone has no cursor keys and no gamepad, only glass, and this is the stick and the buttons drawn on it: a thumb on the circle steers, a thumb on a button fires.

![The panel headed Joystick 0: a circle holding four arrows, with up and right held and drawn dark on blue, and left and down dim. Beside it, Fire 1 above Fire 2, neither held.](joystick@2x.png)

```html
<colophon-cpc-joystick></colophon-cpc-joystick>
```

It has no attributes of its own. It is joystick 0, the one with matrix line 9 to itself; [joystick 1 is keys already](../cpc.en.md#the-joysticks). It is a CPC's alone. A 48K has no joystick port and no interface that adds one is fitted to it, and nothing here drives a +2's two sockets.

## The stick

The circle stays where it is drawn, and the thumb moves on it. The direction held is the one the thumb points from the circle's centre, cut into eight sectors of 45°:

- **A thumb in a straight sector** holds its direction.
- **A thumb in a diagonal sector** holds both its directions, as a real stick closes two of its four switches there.
- **A thumb near the centre,** within three tenths of the circle's radius, holds none.

A thumb that slides off the circle keeps steering until it is lifted, measured from the same centre, because a touch screen has no edge to feel. One thumb steers at a time. A second laid on the circle while the first is down is ignored.

## The buttons

Fire 1 is above Fire 2, the two the same size, in the manual's names. Fire 2 is the main button of an ordinary joystick. [CPCWiki's account of the connector](https://www.cpcwiki.eu/index.php/Connector:Digital_joystick) has most games reading Fire 2 and a few reading Fire 1. It has Spare read very rarely, the AMX mouse being one thing that does.

Spare is not drawn, because almost nothing reads it and every button drawn is one more place to press by mistake.

A button is held for as long as the thumb that pressed it stays down, wherever it slides.

## What it closes

It closes the switches of line 9, the same ones the first gamepad, `joystick="cursors"` and [the keyboard panel](../keyboard/index.en.md) close.

- **A switch closes the moment the thumb touches,** whether the machine runs or is stopped, so a stopped machine can be stepped with a direction held.
- **Letting go waits for a frame** to be presented since the press, as [every key does](../machine/index.en.md#the-keyboard). So a tap too quick for the firmware still reaches it.

A switch the machine holds is filled in blue, its arrow or its name dark on it, so a diagonal fills two arrows. What is drawn is what the machine holds, not what the thumbs hold:

- a direction the first gamepad closes is filled here too;
- a release still waiting for its frame stays filled until the frame comes.

What is held is let go:

- **when the thumb lifts,** or when the system takes the touch away, as a call arriving or a gesture from the edge of the screen does;
- **all at once** when the element leaves the page or its machine reboots.

Two hands on one switch count as one. A direction held both here and on the first gamepad opens when the first of them lets go.

## On the page

The element is drawn wherever the page places it, like [every panel](../panels/index.en.md), on a screen that is touched or not. Showing it only on a touch screen is the page's to decide. A mouse works it too, with its main button, but one pointer cannot steer and fire at once.

A game that asks for a key before it reads the joystick still asks for one, and a touch screen has no key to give. Start from a snapshot taken after that question.
