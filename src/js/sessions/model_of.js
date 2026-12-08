import { MODELS } from "./models"

export function modelOf(model) {
  return MODELS.find(each => each.model == model)
}
