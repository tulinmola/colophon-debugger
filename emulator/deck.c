/*
 * deck.c — a tape in a page, and the reel it turns on.
 *
 * The deck and the reader belong to the machine and travel in its state. The
 * image belongs here, because a reader borrows the bytes where they lie and
 * they must not move while a tape is in.
 */
#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#include "debugger.h"
#include "deck.h"

/* A Spectrum's own tapes are a fraction of this. The rest is for the long
   ones — a multiload's parts, or a recording kept sample by sample. */
#define DEBUGGER_TAPE_SIZE 0x200000

static uint8_t image[DEBUGGER_TAPE_SIZE];
static const char *tape_problem;

/* Bumped by every tape in and out, so a reader can be told from the image it
   is pointed at. */
static uint32_t opened;

static debugger_deck_t *fitted;
static tzx_machine fitted_machine;
static void (*fitted_insert)(tape_t *tape);

void debugger_deck_fit(debugger_deck_t *deck, tzx_machine machine, void (*insert)(tape_t *tape)) {
  fitted = deck;
  fitted_machine = machine;
  fitted_insert = insert;
  tape_problem = NULL;
  opened++;

  tape_init(&deck->tape);
  deck->opened = opened;
  insert(&deck->tape);
}

void debugger_deck_restored(void) {
  if (fitted->opened != opened) {
    tape_init(&fitted->tape);
    fitted->opened = opened;
  }
}

uint8_t *debugger_tape_image(void) { return image; }
uint32_t debugger_tape_capacity(void) { return DEBUGGER_TAPE_SIZE; }

/* None until a machine has stood with one, which is how a page learns there
   is no tape to offer. */
tape_t *debugger_tape(void) { return fitted == NULL ? NULL : &fitted->tape; }

const char *debugger_tape_problem(void) { return tape_problem; }

/* Both are the reader's own, so a rewind carries them together. */
uint32_t debugger_tape_at(void) { return tape_loaded(&fitted->tape) ? fitted->reader.data_at : 0; }

uint32_t debugger_tape_length(void) {
  return tape_loaded(&fitted->tape) ? fitted->reader.image_length : 0;
}

/* The tape comes out before the image is read, so a refusal leaves an empty
 * deck rather than one holding a tape with nothing on it. A length with no
 * room for it is refused first of all, having touched nothing. */
bool debugger_tape_insert(uint32_t length) {
  tape_problem = NULL;

  if (length > DEBUGGER_TAPE_SIZE) {
    tape_problem = "the image is larger than the room a tape is given here";
    return false;
  }

  tape_init(&fitted->tape);
  opened++;
  fitted->opened = opened;

  if (!tzx_open(&fitted->reader, image, length, fitted_machine, &tape_problem)) {
    debugger_capture();
    return false;
  }

  tape_insert(&fitted->tape, tzx_next_pulse, &fitted->reader);
  fitted_insert(&fitted->tape);
  debugger_capture();
  return true;
}

void debugger_tape_eject(void) {
  tape_init(&fitted->tape);
  opened++;
  fitted->opened = opened;
  tape_problem = NULL;
  debugger_capture();
}

void debugger_tape_play(void) {
  tape_play(&fitted->tape);
  debugger_capture();
}

void debugger_tape_stop(void) {
  tape_stop(&fitted->tape);
  debugger_capture();
}
