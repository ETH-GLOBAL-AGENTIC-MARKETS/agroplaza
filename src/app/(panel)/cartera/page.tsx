import type { Metadata } from "next";
import { CarteraView } from "@/components/views/cartera-view";

export const metadata: Metadata = { title: "Book" };

export default function CarteraPage() {
  return <CarteraView />;
}
