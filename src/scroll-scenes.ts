import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);
export function mountScenes(main: HTMLElement) {
  const mm = gsap.matchMedia(main);
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    const line = main.querySelector<SVGPathElement>(".draw");
    if (line) {
      // Non-scaling strokes measure dashes in screen pixels. Four horizontal runs span the full path width.
      const len = () => {
        const r = line.getBoundingClientRect();
        return r.height + 4 * r.width;
      };
      gsap.fromTo(
        line,
        { strokeDasharray: len, strokeDashoffset: len },
        {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: {
            invalidateOnRefresh: true,
            trigger: ".journey",
            start: "top 75%",
            end: "bottom 76%",
            scrub: 0.2,
          },
        },
      );
      gsap.utils.toArray<HTMLElement>(".stage", main).forEach((e) =>
        gsap.from(e, {
          opacity: 0.35,
          scrollTrigger: {
            trigger: e,
            start: "center 100%",
            end: "center 69%",
            scrub: 0.2,
          },
        }),
      );
    }

    // The image containers have fixed aspect ratios. Only remeasure if the journey actually moves.
    const journey = main.querySelector<HTMLElement>(".journey");
    if (!journey) return;
    let prev = journey.offsetTop;
    let timer: number | undefined;
    const observer = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (prev === journey.offsetTop) return;
        prev = journey.offsetTop;
        ScrollTrigger.refresh(true);
      }, 160);
    });
    observer.observe(main);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  });
  if (main.querySelector(".hero"))
    mm.add(
      "(min-width:960px) and (any-pointer:fine) and (prefers-reduced-motion:no-preference)",
      () => {
        gsap.to(".back", {
          yPercent: 7,
          force3D: true,
          ease: "none",
          scrollTrigger: {
            trigger: ".hero",
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      },
    );
  return { update: () => ScrollTrigger.update(), dispose: () => mm.revert() };
}
