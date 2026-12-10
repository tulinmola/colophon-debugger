/*
 * debugger.h — what a host owns, and what a machine owes it.
 *
 * One page holds one machine, so the storage below is shared and sized for
 * the largest a machine may be; each machine file proves it fits.
 *
 * A machine drives: it runs its own loop and calls the record below after
 * each tick. Nothing here names a processor, a bus or a chip.
 */
#ifndef DEBUGGER_H
#define DEBUGGER_H

#include <stdbool.h>
#include <stdint.h>

#include "keyboard.h"
#include "z80.h"

/* A 6128's 128K, the 32K image holding its operating system and BASIC, its
   raster, and a +2's snapshot, which holds the bank paged at 0xC000 a second
   time beside its 128K, 27 bytes of registers and 4 more after its third
   bank. */
#define DEBUGGER_RAM_SIZE 0x20000
#define DEBUGGER_ROM_SIZE 0x8000
#define DEBUGGER_SNAPSHOT_SIZE (31 + DEBUGGER_RAM_SIZE + 0x4000)
#define DEBUGGER_FRAMEBUFFER_SIZE (1024 * 312)
#define DEBUGGER_MACHINE_BYTES 2560
/* A CPC's stereo socket. */
#define DEBUGGER_SOUND_CHANNELS 2

extern uint8_t debugger_ram_bytes[DEBUGGER_RAM_SIZE];
extern uint8_t debugger_rom_bytes[DEBUGGER_ROM_SIZE];
extern uint8_t debugger_framebuffer_bytes[DEBUGGER_FRAMEBUFFER_SIZE];
extern uint8_t debugger_snapshot_bytes[DEBUGGER_SNAPSHOT_SIZE];

/* A wasm export cannot hand back a 64-bit integer without splitting it, and
   every tick a machine here will reach fits in a double exactly. */
typedef double debugger_tick_t;

/* A fetch is neither: reading means reading as data, which is what a reader
   sets a watch on. */
typedef enum {
  DEBUGGER_ACCESS_NONE,
  DEBUGGER_ACCESS_READ,
  DEBUGGER_ACCESS_WRITE,
} debugger_access;

#define DEBUGGER_NOWHERE ((uint32_t)-1)

/* What one tick did. */
typedef struct {
  /* Between instructions and owing the machine nothing, which on a board that
     stops the processor's clock is later than the instruction's end. */
  bool settled;
  /* The edge, not the level: a machine answering with the level counts every
     tick of a sync as a frame. */
  bool frame_ended;
  bool interrupt_acknowledged;
  /* Whatever the machine sounds from moved on this tick, which a machine says
     more cheaply than its levels can be asked for. */
  bool sound_moved;
  uint16_t program_counter;

  /* Only ever compared with what they were, so a machine that counts absolute
     lines may answer with those. */
  uint16_t row;
  uint16_t line;

  debugger_access access;
  uint16_t address;
  uint32_t physical; /* DEBUGGER_NOWHERE where the store reached no memory */
  uint8_t value;
} debugger_moment_t;

typedef struct {
  /* What the record needs of anything it watches. */

  /* Runs at most this many ticks and answers how many it ran, which is fewer
     when the record said to stop. */
  uint32_t (*run)(uint32_t limit);
  bool (*settled)(void);
  /* Once the record has put the machine's own bytes back. NULL where a
     machine derives nothing from them. */
  void (*restore)(void);
  uint8_t (*peek)(uint16_t address);
  /* The levels the last tick left the machine sounding at, a channel each, in
     tenths of a millivolt. Asked as a page begins to listen, and while it
     listens after each tick that moved them. */
  void (*sound)(int32_t levels[DEBUGGER_SOUND_CHANNELS]);

  void *state; /* copied whole, and never read into */
  uint32_t state_bytes;
  uint32_t memory_bytes; /* how much of the shared RAM this machine uses */
  uint32_t ticks_per_frame;
  uint32_t clock_hertz;
  uint32_t sound_channels;

  /* What a page asks of a machine, and only that machine can answer. */

  void (*poke)(uint16_t address, uint8_t value);
  void (*press)(uint8_t key);
  void (*release)(uint8_t key);
  bool (*load_snapshot)(uint32_t length);
  uint32_t (*rgb)(uint8_t sample);           /* one sample, as 0xRRGGBB */
  uint32_t (*physical_of)(uint16_t address); /* where a store lands, or DEBUGGER_NOWHERE */
  /* Where a load comes from, or DEBUGGER_NOWHERE where a ROM answers it. */
  uint32_t (*read_physical_of)(uint16_t address);
  z80_t *processor;
  keyboard_t *matrix;
} debugger_subject_t;

/* Standing a machine forgets whatever stood before it. */
void debugger_stand(const debugger_subject_t *subject);

/* Before each tick, so that a state due is kept of the machine as it stands
   rather than as the tick leaves it. */
void debugger_before(bool settled, uint16_t row, uint16_t line);

/* Where the instruction about to run begins, so the stores it makes can be
   attributed to it and a profiling frame begun there cut, and where the stack
   stands, so a call it began with is known to have returned. A machine held
   off the bus is between instructions for every tick of the hold, so this is
   the processor's own answer and not `settled`. A halted processor fetches
   the same address over and over and runs none of it, which only it can
   say. */
void debugger_fetching(uint16_t program_counter, uint16_t stack_pointer, bool halted);

/* After each tick. False when the record has what it asked for. */
bool debugger_after(const debugger_moment_t *moment);

/* A snapshot loaded over a machine arrives into a history that is not its
   own. */
void debugger_forget(void);

/* No replay reaches a value written from outside the machine, so a moment
   changed that way is kept here or it is lost. */
void debugger_capture(void);

#endif
