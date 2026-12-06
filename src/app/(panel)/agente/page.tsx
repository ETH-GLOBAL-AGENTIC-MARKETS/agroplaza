import type { Metadata } from "next";
import { AgenteView } from "@/components/views/agente-view";

export const metadata: Metadata = { title: "Agente" };

export default function Page() {
  return <AgenteView />;
}
