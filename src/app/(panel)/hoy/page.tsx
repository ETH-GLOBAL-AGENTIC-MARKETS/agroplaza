import type { Metadata } from "next";
import { HoyView } from "@/components/views/hoy-view";

export const metadata: Metadata = { title: "Hoy" };

export default function Page() {
  return <HoyView />;
}
