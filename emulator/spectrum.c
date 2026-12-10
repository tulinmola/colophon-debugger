/*
 * spectrum.c — a ZX Spectrum, wired into the debugger.
 *
 * The board, its own loop calling its own chips, and a word to the record
 * after each tick.
 */
#include <stdbool.h>
#include <stdint.h>
#include <string.h>

#include "debugger.h"
#include "deck.h"
#include "spectrum.h"
#include "spectrum_snapshot.h"
#include "ula.h"
#include "z80_bus.h"

typedef char
    spectrum_raster_fits[SPECTRUM_LARGEST_FRAMEBUFFER <= DEBUGGER_FRAMEBUFFER_SIZE ? 1 : -1];
typedef char spectrum_snapshot_fits
    [SPECTRUM_SNAPSHOT_SNA_128K_REPEATING_SIZE <= DEBUGGER_SNAPSHOT_SIZE ? 1 : -1];

/* A 48K's loudspeaker, or a +2's television. */
#define SPECTRUM_SOUND_CHANNELS 1
typedef char spectrum_sound_fits[SPECTRUM_SOUND_CHANNELS <= DEBUGGER_SOUND_CHANNELS ? 1 : -1];

static struct {
  spectrum_t machine;
  debugger_deck_t deck;
} board;

typedef char spectrum_fits_the_host[sizeof board <= DEBUGGER_MACHINE_BYTES ? 1 : -1];

/* Where a .szx's compressed page is checked before any of it reaches the
   machine. */
static uint8_t szx_scratch[SPECTRUM_SNAPSHOT_SZX_SCRATCH_SIZE];

/* A store below the RAM — into the ROM, or past what a 16K machine has —
   reached nothing to stamp. A +2's banks lie here in order, and are paged as
   the 128 service manual's §4 draws them. */
static uint32_t physical_of(uint16_t address) {
  const spectrum_t *machine = &board.machine;

  if (address < SPECTRUM_RAM_BASE) {
    return DEBUGGER_NOWHERE;
  }

  if (machine->model == SPECTRUM_48K) {
    const uint32_t offset = (uint32_t)(address - SPECTRUM_RAM_BASE);

    return offset < machine->ram_size ? offset : DEBUGGER_NOWHERE;
  }

  const uint8_t banks[] = {5, 2, machine->bank_register & SPECTRUM_BANK_PAGE};
  const uint32_t bank = banks[address / SPECTRUM_BANK_SIZE - 1];

  return bank * SPECTRUM_BANK_SIZE + address % SPECTRUM_BANK_SIZE;
}

/* What the machine's sound is made from, as the last tick left it: the two
   bits of the ULA's last port write, and on a +2 the sound chip's outputs and
   the tape's line as well, which its television hears and a 48K's speaker
   does not. */
static uint32_t last_sources;

static bool sound_moved(void) {
  const spectrum_t *machine = &board.machine;
  const uint8_t *output = machine->psg.output;
  uint32_t sources = (uint32_t)machine->ula.speaker << 1 | (uint32_t)machine->ula.microphone;

  if (machine->model == SPECTRUM_PLUS2) {
    sources |= (uint32_t)tape_level(&board.deck.tape) << 2 | (uint32_t)output[0] << 8 |
               (uint32_t)output[1] << 16 | (uint32_t)output[2] << 24;
  }

  const bool moved = sources != last_sources;

  last_sources = sources;

  return moved;
}

/* Eight lines to a character row. */
static debugger_moment_t moment_of(uint64_t pins, bool retraced) {
  debugger_moment_t moment = {0};

  moment.settled = spectrum_instruction_complete(&board.machine);
  moment.frame_ended = board.machine.monitor.frame_retraced && !retraced;
  moment.sound_moved = sound_moved();
  moment.program_counter = board.machine.cpu.pc;
  moment.row = (uint16_t)(board.machine.ula.line / 8);
  moment.line = board.machine.ula.line;
  z80_bus_access(&moment, &board.machine.cpu, pins, physical_of);

  return moment;
}

/* The processor's own answer, not the machine's: a tick the ULA holds the
   clock for is one the processor did not run, and the instruction about to
   run begins at the tick it truly starts. */
static uint32_t run(uint32_t limit) {
  bool retraced = board.machine.monitor.frame_retraced;

  for (uint32_t count = 0; count < limit; count++) {
    const bool settled_now = spectrum_instruction_complete(&board.machine);
    const uint16_t line = board.machine.ula.line;

    debugger_before(settled_now, (uint16_t)(line / 8), line);

    if (z80_instruction_complete(&board.machine.cpu)) {
      debugger_fetching(board.machine.cpu.pc, board.machine.cpu.sp, board.machine.cpu.halted);
    }

    uint64_t pins = spectrum_tick(&board.machine);
    debugger_moment_t moment = moment_of(pins, retraced);
    retraced = board.machine.monitor.frame_retraced;

    if (!debugger_after(&moment)) {
      return count + 1;
    }
  }

  return limit;
}

static bool settled(void) { return spectrum_instruction_complete(&board.machine); }

static void poke(uint16_t address, uint8_t value);
static void press(uint8_t key);
static void release(uint8_t key);
static bool load_snapshot(uint32_t length);
static uint32_t rgb(uint8_t sample);

static uint8_t peek(uint16_t address) { return spectrum_peek(&board.machine, address); }

static void sound(int32_t levels[DEBUGGER_SOUND_CHANNELS]) {
  levels[0] = spectrum_sound(&board.machine);
}

static bool in_48k_mode(const void *machine) { return spectrum_in_48k_mode(machine); }

static void insert_tape(tape_t *tape) { spectrum_insert_tape(&board.machine, tape); }

/* The model's ROM answering from 0x0000 — a 48K's 16K, or the one chip of
   32K that holds a +2's two — and no interface to fit. */
void debugger_boot_spectrum(spectrum_model model, uint32_t ram_size) {
  spectrum_init(&board.machine, model, debugger_ram_bytes, ram_size, debugger_rom_bytes);
  spectrum_connect_monitor(&board.machine, debugger_framebuffer_bytes);

  const uint32_t clock_hertz = spectrum_clock_hertz(&board.machine);
  const tzx_machine tape_machine = {.rules = TZX_SPECTRUM,
                                    .clock_hertz = clock_hertz,
                                    .in_48k_mode = in_48k_mode,
                                    .asked = &board.machine};

  debugger_deck_fit(&board.deck, tape_machine, insert_tape);

  const debugger_subject_t subject = {.run = run,
                                      .settled = settled,
                                      .restore = debugger_deck_restored,
                                      .peek = peek,
                                      .sound = sound,
                                      .state = &board,
                                      .state_bytes = sizeof board,
                                      .memory_bytes = ram_size,
                                      .poke = poke,
                                      .press = press,
                                      .release = release,
                                      .load_snapshot = load_snapshot,
                                      .rgb = rgb,
                                      .physical_of = physical_of,
                                      /* The ROM takes no store, and answers every read below
                                         the RAM. */
                                      .read_physical_of = physical_of,
                                      .processor = &board.machine.cpu,
                                      .matrix = &board.machine.keyboard,
                                      .ticks_per_frame = board.machine.ula.frame.ticks_per_frame,
                                      .clock_hertz = clock_hertz,
                                      .sound_channels = SPECTRUM_SOUND_CHANNELS};

  debugger_stand(&subject);
}

static bool load_snapshot(uint32_t length) {
  const char *problem = NULL;

  if (!spectrum_snapshot_load_sna(&board.machine, debugger_snapshot_bytes, length, &problem)) {
    return false;
  }

  debugger_forget();
  return true;
}

bool debugger_spectrum_load_z80(uint32_t length) {
  const char *problem = NULL;

  if (!spectrum_snapshot_load_z80(&board.machine, debugger_snapshot_bytes, length, &problem)) {
    return false;
  }

  debugger_forget();
  return true;
}

bool debugger_spectrum_load_szx(uint32_t length) {
  const char *problem = NULL;

  if (!spectrum_snapshot_load_szx(&board.machine, debugger_snapshot_bytes, length, szx_scratch,
                                  &problem)) {
    return false;
  }

  debugger_forget();
  return true;
}

static void poke(uint16_t address, uint8_t value) {
  spectrum_poke(&board.machine, address, value);
  debugger_capture();
}

static void press(uint8_t key) {
  keyboard_t before = board.machine.keyboard;

  keyboard_press(&board.machine.keyboard, key);

  if (memcmp(&before, &board.machine.keyboard, sizeof before) != 0) {
    debugger_capture();
  }
}

static void release(uint8_t key) {
  keyboard_t before = board.machine.keyboard;

  keyboard_release(&board.machine.keyboard, key);

  if (memcmp(&before, &board.machine.keyboard, sizeof before) != 0) {
    debugger_capture();
  }
}

static uint32_t rgb(uint8_t sample) { return ula_rgb(sample); }

ula_t *debugger_spectrum_ula(void) { return &board.machine.ula; }

/* The beam counters are derived from this, so ula.h takes any placing from
   outside through here rather than letting the field be written. */
void debugger_spectrum_ula_seek(uint32_t frame_tick) {
  ula_seek(&board.machine.ula, frame_tick);
  debugger_capture();
}
