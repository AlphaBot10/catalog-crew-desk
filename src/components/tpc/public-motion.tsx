import { useEffect } from "react";

/** Desktop-only enhancement. Native scrolling remains the default and fallback. */
export function PublicMotion() {
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: no-preference) and (pointer: fine) and (min-width: 1024px)");
    let cleanup: (() => void) | undefined;
    let generation = 0;
    const sync = async () => {
      const current = ++generation;
      cleanup?.();
      cleanup = undefined;
      if (!preference.matches) return;
      try {
        const [{ default: Lenis }, { gsap }] = await Promise.all([import("lenis"), import("gsap")]);
        if (current !== generation) return;
        const lenis = new Lenis({
          lerp: 0.12,
          smoothWheel: true,
          syncTouch: false,
          prevent: (node) => Boolean(node.closest('[role="dialog"], [data-lenis-prevent], input, textarea, select')) || Boolean(document.querySelector('[role="dialog"]')),
        });
        const tick = (time: number) => lenis.raf(time * 1000);
        gsap.ticker.add(tick);
        document.documentElement.dataset["tpcScroll"] = "smooth";
        cleanup = () => {
          gsap.ticker.remove(tick);
          lenis.destroy();
          delete document.documentElement.dataset["tpcScroll"];
        };
      } catch {
        // Optional enhancement: do not interfere with navigation if loading fails.
      }
    };
    void sync();
    preference.addEventListener("change", sync);
    return () => {
      ++generation;
      preference.removeEventListener("change", sync);
      cleanup?.();
    };
  }, []);
  return null;
}