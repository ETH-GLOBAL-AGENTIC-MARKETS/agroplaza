import type { Metadata } from "next";
import { AgenteView } from "@/components/views/agente-view";

export const metadata: Metadata = { title: "Agent" };

export default function AgentePage() {
  return <AgenteView />;
}
