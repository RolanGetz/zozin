import type { Metadata } from "next"
import { VerbList } from "@/features/verb-list/verb-list"

export const metadata: Metadata = {
  title: "Lijst van sterke werkwoorden",
  description:
    "Alle Nederlandse sterke werkwoorden in drie kolommen: infinitief, verleden tijd en voltooid deelwoord met hebben of zijn.",
  alternates: { canonical: "/lijst" },
}

export default function VerbListPage() {
  return <VerbList />
}
