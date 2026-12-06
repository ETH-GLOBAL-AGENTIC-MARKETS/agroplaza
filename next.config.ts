import type { NextConfig } from "next";

/** Every path is in English. The old Spanish ones keep working: they redirect, query string included. */
const antiguas: [string, string][] = [
  ["/hoy", "/today"],
  ["/cartera", "/credits"],
  ["/creditos", "/credits"],
  ["/evaluar", "/credits/new"],
  ["/silo", "/credits/delivery"],
  ["/caja", "/cash"],
  ["/agente", "/agent"],
  ["/productor", "/today"],
  ["/insumos", "/today"],
  ["/comprador", "/today"],
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async redirects() {
    return antiguas.map(([source, destination]) => ({ source, destination, permanent: false }));
  },
};

export default nextConfig;
