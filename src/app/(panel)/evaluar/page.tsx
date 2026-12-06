import type { Metadata } from "next";
import { EvaluarView } from "@/components/views/evaluar-view";

export const metadata: Metadata = { title: "Evaluate" };

export default function EvaluarPage() {
  return <EvaluarView />;
}
