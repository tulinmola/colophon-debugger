import { Breakpoints } from "./breakpoints"
import { Keyboard } from "./keyboard"
import { Tape } from "./tape"
import { Z80 } from "./z80"
import { disassemble } from "./z80_disassemble"
import { hex } from "../lang"
import { readColours } from "./colours"

// A tab hidden for an hour owes an hour of emulation. The machine loses the
// time instead, as one switched off would.
const MAXIMUM_DEBT_MILLISECONDS = 80

const TRAP_KINDS = { 1: "execute", 2: "read", 4: "write", 8: "break" }

const GRAINS = { instruction: 0, scanline: 1, row: 2, frame: 3 }

const PROFILING_MODES = { pass: 0, call: 1, until: 2 }

const REACHED = { 1: "start", 2: "call", 3: "jump", 4: "interrupt" }

const STACK_WORDS_READ = 32

const NOWHERE = 0xffffffff,
  PAGE = 0x4000,
  PAGES = 4,
  STAMPS_WRAP = 2 ** 32

function keepNewer(stamps, candidates, offset, now) {
  for (let index = 0; index < candidates.length; index++) {
    const candidate = candidates[index],
      kept = stamps[offset + index],
      newer = kept == 0 || (now - candidate) >>> 0 < (now - kept) >>> 0

    if (candidate != 0 && newer) {
      stamps[offset + index] = candidate
    }
  }
}

// What the host offers whatever machine it is holding: the record it keeps,
// the marks it stops on, the processor and the matrix every board has. A
// machine class adds its own board to this and nothing else.
export class Machine extends EventTarget {
  #advance
  #breakInstructions = false
  #breakpoints
  #cssColours
  #debt = 0
  #executions
  #framebuffer
  #greys
  #keyboard
  #last = 0
  #module
  #movedFrom = 0
  #palette
  #pendingReleases = new Set()
  #presentCount = 0
  #presentedAt = 0
  #pressedAt = new Map()
  #profiledNames
  #profiling
  #ram
  #reads
  #request
  #soundStart
  #tape
  #writes
  #z80

  // How many of the machine's milliseconds are run for each of the reader's.
  speed = 1

  trap

  // The module's memory never grows (the host holds all of it in fixed
  // storage), so the views taken here stay valid for the machine's life.
  constructor(module, { ramSize, framebufferSize, colourCodes }) {
    super()

    const z80Pointer = module._debugger_z80(),
      keyboardPointer = module._debugger_keyboard(),
      framebufferPointer = module._debugger_framebuffer(),
      ramPointer = module._debugger_ram(),
      tapePointer = module._debugger_tape(),
      writesStart = module._debugger_writes() >> 2,
      readsStart = module._debugger_reads() >> 2,
      executionsStart = module._debugger_executions() >> 2,
      profiledNamesPointer = module._debugger_profiled_names(),
      { palette, greys, cssColours } = readColours(code => module._debugger_rgb(code), colourCodes),
      capture = () => module._debugger_capture()

    this.#advance = this.onAnimationFrame.bind(this)
    this.#module = module
    this.#breakpoints = new Breakpoints(module)
    this.#palette = palette
    this.#greys = greys
    this.#cssColours = cssColours
    this.#z80 = new Z80(module, z80Pointer, capture)
    this.#keyboard = new Keyboard(module, keyboardPointer, capture)
    this.#tape = tapePointer == 0 ? null : new Tape(module, tapePointer, capture)
    this.#framebuffer = module.HEAPU8.subarray(
      framebufferPointer,
      framebufferPointer + framebufferSize
    )
    this.#ram = module.HEAPU8.subarray(ramPointer, ramPointer + ramSize)
    this.#writes = module.HEAPU32.subarray(writesStart, writesStart + ramSize)
    this.#reads = module.HEAPU32.subarray(readsStart, readsStart + 0x10000)
    this.#executions = module.HEAPU32.subarray(executionsStart, executionsStart + 0x10000)
    this.#profiledNames = module.HEAPU8.subarray(
      profiledNamesPointer,
      profiledNamesPointer + 0x10000
    )
    this.#soundStart = module._debugger_sound() >> 2
  }

  get module() {
    return this.#module
  }

  get z80() {
    return this.#z80
  }

  get keyboard() {
    return this.#keyboard
  }

  get breakpoints() {
    return this.#breakpoints
  }

  // Null until a machine has stood with a deck to put a tape in.
  get tape() {
    return this.#tape
  }

  get tapeDeck() {
    return this.constructor.tapeDeck
  }

  get screenModes() {
    return this.constructor.screenModes
  }

  get palette() {
    return this.#palette
  }

  get greys() {
    return this.#greys
  }

  get cssColours() {
    return this.#cssColours
  }

  get framebuffer() {
    return this.#framebuffer
  }

  get ram() {
    return this.#ram
  }

  // The tick each byte was last written, read or executed: its low 32 bits,
  // zero for never. Writes are kept by physical byte, the rest by address.
  get writes() {
    return this.#writes
  }

  get reads() {
    return this.#reads
  }

  get executions() {
    return this.#executions
  }

  // Where the machine's last move forward began; a move back began nothing.
  get movedFrom() {
    return this.#movedFrom
  }

  get breakInstructions() {
    return this.#breakInstructions
  }

  set breakInstructions(honoured) {
    this.#breakInstructions = honoured
    this.#module._debugger_set_break_instructions(honoured)
  }

  get profiling() {
    return this.#profiling
  }

  // The same profiling again keeps the profiling frames already cut by it. An
  // until with no end yet ends each where the next begins, as a pass does.
  set profiling(profiling) {
    const { start, mode, end } = profiling ?? {},
      standing = this.#profiling ?? {}

    if (start == standing.start && mode == standing.mode && end == standing.end) {
      return
    }

    this.#profiling = profiling

    if (profiling) {
      this.#module._debugger_set_profiling(start, PROFILING_MODES[mode], end ?? start)
    } else {
      this.#module._debugger_clear_profiling()
    }
  }

  get running() {
    return this.#request != null
  }

  get frame() {
    return this.#module._debugger_frame()
  }

  get ticks() {
    return this.#module._debugger_ticks()
  }

  get historyFrom() {
    return this.#module._debugger_history_from()
  }

  get historyUntil() {
    return this.#module._debugger_history_until()
  }

  get soundChannels() {
    return this.#module._debugger_sound_channels()
  }

  start() {
    if (this.running) {
      return
    }

    this.#last = performance.now()
    this.#debt = 0
    this.trap = null
    this.#request = requestAnimationFrame(this.#advance)

    const started = new Event("machine:start")
    this.dispatchEvent(started)
  }

  stop() {
    if (!this.running) {
      return
    }

    cancelAnimationFrame(this.#request)
    this.#request = null
    this.#module._debugger_finish_instruction()

    const stopped = new Event("machine:stop")
    this.dispatchEvent(stopped)
    this.present()
  }

  step() {
    this.#stepTo("instruction")
  }

  stepScanline() {
    this.#stepTo("scanline")
  }

  stepRow() {
    this.#stepTo("row")
  }

  stepFrame() {
    this.#stepTo("frame")
  }

  stepOver() {
    this.stop()

    const pc = this.#z80.pc,
      peek = address => this.peek(address),
      { calls, repeats } = disassemble(peek, pc)

    if (calls || repeats) {
      this.#runPast(pc)
    } else {
      this.step()
    }
  }

  stepOut() {
    this.stop()

    const enclosing = this.#enclosingCall()

    if (enclosing == null) {
      return false
    }

    this.#runPast(enclosing)
    return true
  }

  stepBack() {
    this.#stepBackTo("instruction")
  }

  stepBackScanline() {
    this.#stepBackTo("scanline")
  }

  stepBackRow() {
    this.#stepBackTo("row")
  }

  stepBackFrame() {
    this.#stepBackTo("frame")
  }

  rewind(tick) {
    this.stop()
    this.#module._debugger_seek(tick)
    this.trap = null
    this.present()
  }

  returnToNow() {
    this.rewind(this.historyUntil)
  }

  rewindToWriter(address) {
    const stored = this.findWrite(address, this.ticks)

    if (stored) {
      this.rewind(stored.tick)
    }
  }

  findWrite(address, before) {
    const module = this.#module

    if (!module._debugger_trace_find(address, before)) {
      return null
    }

    return {
      tick: module._debugger_trace_tick(),
      pc: module._debugger_trace_pc(),
      value: module._debugger_trace_value()
    }
  }

  profilingCuts() {
    const module = this.#module,
      held = module._debugger_profiling_cuts_held(),
      oldest = this.historyFrom,
      cuts = []

    for (let index = 0; index < held; index++) {
      const tick = module._debugger_profiling_cut_tick(index)

      if (tick >= oldest) {
        cuts.push({
          tick,
          frame: module._debugger_profiling_cut_frame(index),
          opens: module._debugger_profiling_cut_opens(index) != 0
        })
      }
    }

    return cuts
  }

  profile(from, until, namedAddresses = []) {
    const module = this.#module,
      names = this.#profiledNames

    names.fill(0)

    for (const address of namedAddresses) {
      names[address] = 1
    }

    module._debugger_profile(from, until)

    const held = module._debugger_profiled_routines_held(),
      spanTicks = module._debugger_profiled_routine_ticks(0),
      routines = [{ ticks: spanTicks, totalTicks: spanTicks, children: [] }]

    for (let index = 1; index < held; index++) {
      const ticks = module._debugger_profiled_routine_ticks(index)

      routines.push({
        entry: module._debugger_profiled_routine_entry(index),
        reached: REACHED[module._debugger_profiled_routine_reached(index)],
        calls: module._debugger_profiled_routine_calls(index),
        ticks,
        totalTicks: ticks,
        children: []
      })
    }

    for (let index = held - 1; index > 0; index--) {
      const routine = routines[index],
        parent = routines[module._debugger_profiled_routine_parent(index)]

      parent.totalTicks += routine.totalTicks
      parent.children.push(routine)
    }

    for (const routine of routines) {
      routine.children.sort((one, other) => other.totalTicks - one.totalTicks)
    }

    return routines[0]
  }

  capture() {
    this.#module._debugger_capture()
  }

  runFrames(frames) {
    this.#module._debugger_run_frames(frames)
  }

  listen(rate) {
    this.#module._debugger_listen(rate)
  }

  stopListening() {
    this.#module._debugger_stop_listening()
  }

  setListeningRate(rate) {
    this.#module._debugger_set_listening_rate(rate)
  }

  // A view onto the module's memory, channels interleaved, which the next run
  // writes over.
  hear() {
    const frames = this.#module._debugger_hear(),
      start = this.#soundStart

    return this.#module.HEAPF32.subarray(start, start + frames * this.soundChannels)
  }

  physicalOf(address) {
    const physical = this.#module._debugger_physical_of(address) >>> 0
    return physical == NOWHERE ? null : physical
  }

  readPhysicalOf(address) {
    const physical = this.#module._debugger_read_physical_of(address) >>> 0
    return physical == NOWHERE ? null : physical
  }

  // A range's stamps, from base on, into arrays the range long. The
  // processor's space finds each write where its page lands now, and the RAM
  // finds each read and execution where the processor reads that bank from
  // now, so a bank it is not reading has only writes.
  stampsOf(space, base, { written, read, executed }) {
    const now = this.ticks % STAMPS_WRAP

    for (let offset = 0; offset < written.length;) {
      const at = base + offset,
        within = at % PAGE,
        count = Math.min(PAGE - within, written.length - offset),
        end = offset + count

      if (space == "cpu") {
        const physical = this.physicalOf(at),
          reads = this.#reads.subarray(at, at + count),
          executions = this.#executions.subarray(at, at + count)

        if (physical == null) {
          written.fill(0, offset, end)
        } else {
          const writes = this.#writes.subarray(physical, physical + count)
          written.set(writes, offset)
        }

        read.set(reads, offset)
        executed.set(executions, offset)
      } else {
        const writes = this.#writes.subarray(at, at + count),
          bank = Math.floor(at / PAGE)

        written.set(writes, offset)
        read.fill(0, offset, end)
        executed.fill(0, offset, end)

        for (let page = 0; page < PAGES; page++) {
          const source = this.readPhysicalOf(page * PAGE)

          if (source != null && Math.floor(source / PAGE) == bank) {
            const seen = page * PAGE + within,
              reads = this.#reads.subarray(seen, seen + count),
              executions = this.#executions.subarray(seen, seen + count)

            keepNewer(read, reads, offset, now)
            keepNewer(executed, executions, offset, now)
          }
        }
      }

      offset = end
    }
  }

  peek(address) {
    return this.#module._debugger_peek(address)
  }

  poke(address, value) {
    this.#module._debugger_poke(address, value)
  }

  writeRam(physical, value) {
    this.#ram[physical] = value
    this.#module._debugger_capture()
  }

  loadSnapshot(bytes) {
    return this.placeSnapshot(bytes) && this.#module._debugger_load_snapshot(bytes.length)
  }

  // Refused rather than written where there is no room, as a disc is: the
  // buffer is fixed and what follows it is the record.
  placeSnapshot(bytes) {
    const module = this.#module

    if (bytes.length > module._debugger_snapshot_capacity()) {
      return false
    }

    module.HEAPU8.set(bytes, module._debugger_snapshot())
    return true
  }

  pressKey(key) {
    this.#pendingReleases.delete(key)
    this.#pressedAt.set(key, this.#presentCount)
    this.#module._debugger_press(key)
  }

  // The firmware reads the matrix once a frame, so a key pressed and let go
  // between two reads was never pressed at all.
  releaseKey(key) {
    if (this.#presentCount > this.#pressedAt.get(key)) {
      this.#pressedAt.delete(key)
      this.#module._debugger_release(key)
    } else {
      this.#pendingReleases.add(key)
    }
  }

  present() {
    const ticks = this.ticks

    if (ticks != this.#presentedAt) {
      this.#movedFrom = Math.min(this.#presentedAt, ticks)
      this.#presentedAt = ticks
    }

    this.#presentCount++

    for (const key of this.#pendingReleases) {
      this.#pressedAt.delete(key)
      this.#module._debugger_release(key)
    }
    this.#pendingReleases.clear()

    const frame = new Event("machine:frame")
    this.dispatchEvent(frame)
    this.changed()
  }

  changed() {
    const change = new Event("machine:changed")
    this.dispatchEvent(change)
  }

  readTrap() {
    const kind = this.#module._debugger_trap_kind()

    if (kind == 0) {
      return null
    }

    return { kind: TRAP_KINDS[kind], address: this.#module._debugger_trap_address() }
  }

  onAnimationFrame(now) {
    this.#request = requestAnimationFrame(this.#advance)

    const advancing = new Event("machine:advance")
    this.dispatchEvent(advancing)

    const ticksPerMillisecond = this.clockHertz / 1000,
      owed = (now - this.#last) * ticksPerMillisecond * this.speed,
      maximum = MAXIMUM_DEBT_MILLISECONDS * ticksPerMillisecond * this.speed

    this.#debt = Math.min(this.#debt + owed, maximum)
    this.#last = now

    let ran = false
    while (this.#debt > 0) {
      // Running past the time owed by a frame's length lets one finish, so
      // the picture is presented whole.
      const limit = Math.ceil(this.#debt) + this.ticksPerFrame
      this.#debt -= this.#module._debugger_run_until_retrace(limit)
      ran = true

      const trap = this.readTrap()
      if (trap) {
        this.trap = trap
        this.#breakpoints.removeIfOnce(trap.address, trap.kind)
        this.stop()
        this.#announceTrap()
        return
      }
    }

    if (ran) {
      this.present()
    }
  }

  #stepTo(grain) {
    this.stop()
    this.#module._debugger_step_to(GRAINS[grain])
    this.trap = this.readTrap()
    if (this.trap) {
      this.#breakpoints.removeIfOnce(this.trap.address, this.trap.kind)
    }
    this.present()
    this.#announceTrap()
  }

  #stepBackTo(grain) {
    this.stop()
    this.#module._debugger_step_back_to(GRAINS[grain])
    this.trap = null
    this.present()
  }

  #runPast(instruction) {
    const peek = address => this.peek(address),
      { length } = disassemble(peek, instruction),
      label = `after ${hex(instruction, { digits: 4, prefix: "&" })}`

    this.#breakpoints.addOnce((instruction + length) & 0xffff, label)
    this.start()
  }

  #enclosingCall() {
    const peek = address => this.peek(address),
      ticks = this.ticks

    for (
      let words = 0, at = this.#z80.sp;
      words < STACK_WORDS_READ;
      words++, at = (at + 2) & 0xffff
    ) {
      const physical = this.#module._debugger_physical_of(at),
        writer = this.findWrite(physical, ticks)

      if (!writer) {
        continue
      }

      const { length, calls } = disassemble(peek, writer.pc),
        pushed = peek(at) | (peek((at + 1) & 0xffff) << 8)

      if (calls && pushed == ((writer.pc + length) & 0xffff)) {
        return writer.pc
      }
    }

    return null
  }

  #announceTrap() {
    if (this.trap) {
      const trapped = new Event("machine:break")
      this.dispatchEvent(trapped)
    }
  }
}
