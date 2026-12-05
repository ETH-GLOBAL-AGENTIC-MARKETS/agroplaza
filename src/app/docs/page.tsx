import type { Metadata } from "next";
import { DocsView } from "@/components/views/docs-view";
import { getPrecios } from "@/lib/data";

export const metadata: Metadata = { title: "Technical docs" };

export default function DocsPage() {
  return <DocsView precios={getPrecios()} />;
}
