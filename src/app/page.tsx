import { Hero } from "@/components/landing/hero";
import { SmoothScroll } from "@/components/landing/smooth-scroll";
import { HomeView } from "@/components/views/home-view";
import { getPrecios } from "@/lib/data";

export default function Home() {
  return (
    <SmoothScroll>
      <Hero precios={getPrecios()} />

      {/* Everything below rises and covers the hero. */}
      <div className="relative z-10 rounded-t-[2rem] bg-canvas shadow-[0_-40px_80px_rgba(0,0,0,0.6)]">
        <HomeView />
      </div>
    </SmoothScroll>
  );
}
