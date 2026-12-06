import type { Metadata } from "next";
import { SiloView } from "@/components/views/silo-view";

export const metadata: Metadata = { title: "Registrar entrega" };

export default function Page() {
  return <SiloView />;
}
