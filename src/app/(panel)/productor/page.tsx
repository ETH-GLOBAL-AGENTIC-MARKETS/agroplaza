import type { Metadata } from "next";
import { ProductorView } from "@/components/views/productor-view";

export const metadata: Metadata = { title: "Producer" };

export default function ProductorPage() {
  return <ProductorView />;
}
