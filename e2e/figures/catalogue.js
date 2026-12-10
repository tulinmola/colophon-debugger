import { BOOT_FRAMES, runFrames, type } from "./figure"

export async function catalogue(element, framesAfter) {
  await runFrames(element, BOOT_FRAMES)
  await type(element, "cat\n")
  await runFrames(element, framesAfter)
}
