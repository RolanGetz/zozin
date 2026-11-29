import type { AuxiliaryChoice, Verb } from "@/core/verb"

export const AUXILIARY_LABELS: Record<AuxiliaryChoice, string> = {
  hebben: "hebben",
  zijn: "zijn",
  both: "hebben / zijn",
  none: "—",
}

/** "vroor/vroos" -> "vroor / vroos" */
export const formatForm = (form: string): string => form.split("/").join(" / ")

export const formatPast = (verb: Verb): string =>
  [verb.pastSingular, verb.pastPlural].filter(Boolean).map(formatForm).join(" – ")

export const pluralize = (count: number, one: string, many: string): string =>
  `${count} ${count === 1 ? one : many}`
