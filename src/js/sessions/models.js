import { FAMILIES } from "./families"

export const MODELS = FAMILIES.flatMap(family => family.models)
