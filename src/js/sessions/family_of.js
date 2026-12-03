import { FAMILIES } from "./families"

export function familyOf(model) {
  return FAMILIES.find(family => family.models.some(each => each.model == model))
}
