import type { Metadata } from "next";
import { EvaluarView } from "@/components/views/evaluar-view";

export const metadata: Metadata = { title: "Nuevo crédito" };

export default function Page() {
  return <EvaluarView />;
}
