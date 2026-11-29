import { expectedAuxiliary, VERB_FORMS, type AuxiliaryChoice, type Verb, type VerbForm } from "./verb"

export type Answers = Record<VerbForm, string>

export type FormResult = {
  correct: boolean
  /** All accepted spellings; empty when the form does not exist. */
  accepted: string[]
}

export type AuxiliaryResult = {
  correct: boolean
  expected: AuxiliaryChoice
  /**
   * The verb takes both auxiliaries but only one was chosen. Counted as correct,
   * the UI can still point out that the other one is possible too.
   */
  partial: boolean
}

export type CheckResult = {
  forms: Record<VerbForm, FormResult>
  auxiliary: AuxiliaryResult
  /** Every form and the auxiliary are correct. */
  perfect: boolean
}

export const EMPTY_ANSWERS: Answers = { pastSingular: "", pastPlural: "", pastParticiple: "" }

export function normalizeAnswer(answer: string): string {
  return answer.trim().toLowerCase().replace(/\s+/g, " ")
}

/** "vroor/vroos" -> ["vroor", "vroos"]; "" -> []. */
export function alternatives(form: string): string[] {
  return form
    .split("/")
    .map(normalizeAnswer)
    .filter(Boolean)
}

/** A form that does not exist (empty) is correct only when left empty. */
export function isCorrectForm(answer: string, form: string): boolean {
  const accepted = alternatives(form)
  const given = normalizeAnswer(answer)
  return accepted.length === 0 ? given === "" : accepted.includes(given)
}

export function checkAuxiliary(verb: Verb, choice: AuxiliaryChoice): AuxiliaryResult {
  const expected = expectedAuxiliary(verb)
  const partial = expected === "both" && (choice === "hebben" || choice === "zijn")
  return { correct: choice === expected || partial, expected, partial }
}

export function checkAnswers(verb: Verb, answers: Answers, auxiliary: AuxiliaryChoice): CheckResult {
  const forms = Object.fromEntries(
    VERB_FORMS.map(form => [
      form,
      { correct: isCorrectForm(answers[form], verb[form]), accepted: alternatives(verb[form]) },
    ])
  ) as Record<VerbForm, FormResult>
  const aux = checkAuxiliary(verb, auxiliary)
  return {
    forms,
    auxiliary: aux,
    perfect: aux.correct && VERB_FORMS.every(form => forms[form].correct),
  }
}

/**
 * Auxiliary selected before the user answers: nothing, because choosing hebben or zijn is part
 * of the exercise. Only zullen (no perfect tense) has a single option, "none", preselected.
 */
export function initialAuxiliary(verb: Verb): AuxiliaryChoice | null {
  return verb.auxiliary === null ? "none" : null
}
