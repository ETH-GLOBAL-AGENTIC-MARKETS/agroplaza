import type { Metadata } from "next";
import { HoyView } from "@/components/views/hoy-view";

export const metadata: Metadata = { title: "Today" };

export default function HoyPage() {
  return <HoyView />;
}
