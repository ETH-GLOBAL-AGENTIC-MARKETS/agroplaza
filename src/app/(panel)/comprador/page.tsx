import type { Metadata } from "next";
import { CompradorView } from "@/components/views/comprador-view";

export const metadata: Metadata = { title: "Buyer" };

export default function CompradorPage() {
  return <CompradorView />;
}
