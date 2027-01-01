import { useLayoutEffect } from "react";
import Lenis from "lenis";

export function useMotion(path: string) {
  useLayoutEffect(() => {
    const main = document.querySelector("main")!;
    const desktop = matchMedia(
      "(min-width:960px) and (any-pointer:fine) and (prefers-reduced-motion:no-preference)",
    );
    const motion = matchMedia("(prefers-reduced-motion:no-preference)");
    let lenis: Lenis | undefined;
    let scenes:
      ReturnType<typeof import("./scroll-scenes").mountScenes> | undefined;
    let disposed = false;
    function setupWheel() {
      lenis?.destroy();
      lenis = undefined;
      if (!desktop.matches) return;
      // This version sleeps between wheel gestures. No permanent RAF/ticker.
      lenis = new Lenis({
        autoRaf: true,
        // Keep wheel momentum, but let short scans of the listing grid settle sooner.
        lerp: path === "/properties" ? 0.23 : 0.135,
        smoothWheel: true,
        syncTouch: false,
        anchors: true,
        stopInertiaOnNavigate: true,
        prevent: (node) => node.tagName === "TEXTAREA",
      });
      if (main.querySelector(".journey")) {
        lenis.on("scroll", () => scenes?.update());
      }
    }
    setupWheel();
    desktop.addEventListener("change", setupWheel);
    function stopWheel() {
      desktop.removeEventListener("change", setupWheel);
      lenis?.destroy();
    }
    // Listing pages have no scroll-linked scenes or section masks.
    if (path === "/properties") return stopWheel;

    // Trigger the existing one-shot masks only when they reach the viewport.
    // Native animations release their layers as soon as each reveal finishes.
    const reveals = Array.from(main.querySelectorAll<HTMLElement>(".reveal"));
    const animations = new Set<Animation>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          observer.unobserve(target);
          if (!motion.matches) continue;
          const clipPath =
            reveals.indexOf(target as HTMLElement) % 2
              ? "inset(0 0 5% 0)"
              : "inset(0 4% 0 0)";
          const animation = target.animate(
            [
              { opacity: 0, transform: "translateY(22px)", clipPath },
              { opacity: 1, transform: "translateY(0)", clipPath: "inset(0)" },
            ],
            { duration: 720, easing: "cubic-bezier(.165,.84,.44,1)" },
          );
          animations.add(animation);
          animation.onfinish = () => animations.delete(animation);
        }
      },
      { rootMargin: "0px 0px -30px 0px" },
    );
    reveals.forEach((el) => observer.observe(el));
    function cancel() {
      animations.forEach((animation) => animation.cancel());
      animations.clear();
    }
    motion.addEventListener("change", cancel);
    if (main.querySelector(".journey")) {
      void import("./scroll-scenes").then(({ mountScenes }) => {
        if (!disposed) scenes = mountScenes(main);
      });
    }
    return () => {
      disposed = true;
      observer.disconnect();
      cancel();
      motion.removeEventListener("change", cancel);
      stopWheel();
      scenes?.dispose();
    };
  }, [path]);
}
