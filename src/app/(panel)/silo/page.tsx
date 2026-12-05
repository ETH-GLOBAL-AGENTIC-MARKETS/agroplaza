import type { Metadata } from "next";
import { SiloView } from "@/components/views/silo-view";

export const metadata: Metadata = { title: "Silo" };

export default function SiloPage() {
  return <SiloView />;
}
