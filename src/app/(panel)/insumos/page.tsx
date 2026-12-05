import type { Metadata } from "next";
import { InsumosView } from "@/components/views/insumos-view";

export const metadata: Metadata = { title: "Input supplier" };

export default function InsumosPage() {
  return <InsumosView />;
}
