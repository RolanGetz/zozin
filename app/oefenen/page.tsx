import type { Metadata } from "next"
import { Trainer } from "@/features/trainer/trainer"

export const metadata: Metadata = {
  title: "Oefenen",
  description: "Oefen de verleden tijd en het voltooid deelwoord van Nederlandse sterke werkwoorden.",
}

export default function TrainerPage() {
  return <Trainer />
}
