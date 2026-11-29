import type { Verb } from "./verb"

/** Lowercase and strip diacritics so "voldoen" also finds "voldóen". */
export function searchKey(text: string): string {
  return text.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
}

export function verbSearchText(verb: Verb): string {
  return searchKey([verb.infinitive, verb.hint ?? "", verb.pastSingular, verb.pastPlural, verb.pastParticiple].join(" "))
}

export function matchesQuery(verb: Verb, query: string): boolean {
  const q = searchKey(query.trim())
  return q === "" || verbSearchText(verb).includes(q)
}
