import type { Metadata } from "next"
import { vowelGroups } from "@/core/verb-page"
import { verbPages } from "@/data/verb-repository"
import { VowelGroups } from "@/features/vowel-groups/vowel-groups"
import { OVERVIEW_TITLE, overviewDescription } from "@/features/vowel-groups/vowel-groups-text"

export const metadata: Metadata = {
  title: OVERVIEW_TITLE,
  description: overviewDescription(vowelGroups(verbPages)),
  alternates: { canonical: "/klinkerwisseling" },
}

export default function KlinkerwisselingPage() {
  return <VowelGroups />
}
