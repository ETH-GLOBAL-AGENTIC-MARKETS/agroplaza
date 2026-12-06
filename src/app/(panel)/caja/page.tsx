import type { Metadata } from "next";
import { CajaView } from "@/components/views/caja-view";

export const metadata: Metadata = { title: "Cash" };

export default function CajaPage() {
  return <CajaView />;
}
