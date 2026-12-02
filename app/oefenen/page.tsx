import type { Metadata } from "next"
import { Trainer } from "@/features/trainer/trainer"

export const metadata: Metadata = {
  title: "Sterke werkwoorden oefenen",
  description:
    "Oefen gratis de verleden tijd, het voltooid deelwoord en hebben of zijn van Nederlandse sterke werkwoorden. Zonder account, ook op je telefoon.",
  alternates: { canonical: "/oefenen" },
}

export default function TrainerPage() {
  return <Trainer />
}
