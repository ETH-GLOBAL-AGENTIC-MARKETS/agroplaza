import type { Metadata } from "next";
import { CarteraView } from "@/components/views/cartera-view";

export const metadata: Metadata = { title: "Créditos" };

export default function CreditosPage() {
  return <CarteraView />;
}
