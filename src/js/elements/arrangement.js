import { Element } from "./element"
import { alignments } from "../arrangement"
import { html } from "../lang"

const LIFT_DISTANCE = 4

const SNAP_DISTANCE = 16

const SCROLLING_EDGE = 32,
  SCROLL_STEP = 16

function scrollStep(at, from, until) {
  if (at < from + SCROLLING_EDGE) {
    return -SCROLL_STEP
  }

  if (at > until - SCROLLING_EDGE) {
    return SCROLL_STEP
  }

  return 0
}

function scrollerOf(host) {
  for (let node = host.parentElement; node != document.body; node = node.parentElement) {
    const { overflow } = getComputedStyle(node)

    if (overflow.includes("auto") || overflow.includes("scroll")) {
      return node
    }
  }

  return null
}

function near(one, other) {
  return Math.abs(one - other) < 0.5
}

function nearest(at, candidates, least) {
  const close = candidates.filter(
    each => each.at >= least && Math.abs(each.at - at) <= SNAP_DISTANCE
  )

  return close.sort((one, other) => Math.abs(one.at - at) - Math.abs(other.at - at))[0]
}

function includesAlignment(candidates, { at, line }) {
  return candidates.some(each => near(each.at, at) && near(each.line, line))
}

class ArrangementElement extends Element {
  #across
  #down
  #grip = null
  #host = null
  #panel = null
  #pressed = null
  #scroller = null
  #spots = null

  static create(host, panel, event) {
    const arrangement = document.createElement("colophon-arrangement")

    arrangement.#host = host
    arrangement.#panel = panel
    arrangement.#pressed = event
    host.after(arrangement)
  }

  init() {
    this.innerHTML = html`<div class="guide across" hidden></div>
      <div class="guide down" hidden></div>`
    this.#across = this.querySelector(".across")
    this.#down = this.querySelector(".down")

    const { signal } = this

    window.addEventListener("pointermove", this.onPointerMove.bind(this), { signal })
    window.addEventListener("pointerup", this.onPointerUp.bind(this), { signal })
    window.addEventListener("pointercancel", this.onPointerCancel.bind(this), { signal })
  }

  dispose() {
    this.#panel.classList.remove("lifted")
    this.#host.place()
  }

  onPointerMove(event) {
    if (event.pointerId != this.#pressed.pointerId) {
      return
    }

    // Before the pointer is captured, a release outside the page may never arrive.
    if (event.buttons == 0) {
      this.remove()
      return
    }

    const { clientX, clientY } = event

    if (this.#grip == null) {
      const moved = Math.hypot(clientX - this.#pressed.clientX, clientY - this.#pressed.clientY)

      if (moved < LIFT_DISTANCE) {
        return
      }

      this.#lift(event)
    }

    const view = this.#visibleArea(),
      across = scrollStep(clientX, view.left, view.right),
      down = scrollStep(clientY, view.top, view.bottom),
      scroller = this.#scroller ?? window

    scroller.scrollBy(across, down)

    const origin = this.#spotOrigin(),
      x = clientX - this.#grip.x - origin.x,
      y = clientY - this.#grip.y - origin.y

    this.#hold(x, y, origin)
  }

  onPointerUp(event) {
    if (event.pointerId != this.#pressed.pointerId) {
      return
    }

    const spots = this.#spots

    this.remove()

    if (spots) {
      this.#host.arrange(spots)
    }
  }

  onPointerCancel(event) {
    if (event.pointerId == this.#pressed.pointerId) {
      this.remove()
    }
  }

  #lift(event) {
    const box = this.#panel.getBoundingClientRect()

    this.#grip = { x: this.#pressed.clientX - box.left, y: this.#pressed.clientY - box.top }
    this.#scroller = scrollerOf(this.#host)
    this.#host.settle()
    this.#host.setPointerCapture(event.pointerId)
    this.#panel.classList.add("lifted")
  }

  #visibleArea() {
    const viewport = { left: 0, top: 0, right: innerWidth, bottom: innerHeight },
      box = this.#scroller?.getBoundingClientRect() ?? viewport

    return {
      left: Math.max(box.left, 0),
      top: Math.max(box.top, 0),
      right: Math.min(box.right, innerWidth),
      bottom: Math.min(box.bottom, innerHeight)
    }
  }

  #spotOrigin() {
    const box = this.#host.getBoundingClientRect()

    return { x: box.left + this.#host.clientLeft, y: box.top + this.#host.clientTop }
  }

  #hold(x, y, origin) {
    const host = this.#host,
      panel = this.#panel,
      edges = host.edges(),
      size = { width: panel.offsetWidth, height: panel.offsetHeight },
      others = host.layout({ without: panel }),
      { across, down } = alignments(others, size, edges),
      alignedAcross = nearest(x, across, edges.left),
      alignedDown = nearest(y, down, edges.top),
      spot = {
        x: alignedAcross?.at ?? Math.max(x, edges.left),
        y: alignedDown?.at ?? Math.max(y, edges.top)
      },
      spots = this.#spotsAt(spot, others),
      layout = host.layout({ spots }),
      landing = layout.find(item => item.panel == panel),
      standing = layout.filter(item => item.panel != panel),
      after = alignments(standing, size, edges),
      keptAcross =
        alignedAcross && near(landing.x, spot.x) && includesAlignment(after.across, alignedAcross),
      keptDown =
        alignedDown && near(landing.y, spot.y) && includesAlignment(after.down, alignedDown)

    host.place(layout)
    this.#spots = spots
    this.#showGuide(this.#across, alignedAcross, keptAcross, "left", origin.x)
    this.#showGuide(this.#down, alignedDown, keptDown, "top", origin.y)
  }

  #spotsAt(spot, others) {
    const standing = others.map(item => [item.panel, item]),
      before = new Map(standing),
      held = new Map([[this.#panel, spot]]),
      pushed = this.#host.layout({ spots: held, first: this.#panel }),
      spots = new Map()

    for (const { panel, x, y } of pushed) {
      const was = before.get(panel)

      if (was == null || x != was.x || y != was.y) {
        spots.set(panel, { x, y })
      }
    }

    return spots
  }

  #showGuide(guide, alignment, kept, side, from) {
    guide.hidden = alignment == null

    if (alignment) {
      guide.classList.toggle("lost", !kept)
      guide.style[side] = `${from + alignment.line}px`
    }
  }
}

ArrangementElement.define("colophon-arrangement")

export { ArrangementElement as Arrangement }
