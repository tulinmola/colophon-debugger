import { Cpc } from "./cpc"
import { Spectrum } from "./spectrum"

const MACHINES = [Cpc, Spectrum]

export function createMachine(model, options) {
  const machineClass = MACHINES.find(each => each.models.some(entry => entry.model == model))

  return machineClass.create(model, options)
}
