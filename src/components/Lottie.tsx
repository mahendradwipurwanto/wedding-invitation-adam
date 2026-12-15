"use client";

import { useEffect, useRef } from "react";
import { lottieAnimations, type LottieName } from "@/lib/lottie-data";

/** Renders one of the built-in Lottie animations with lottie-web (SVG renderer). */
export function Lottie({ name, className = "" }: { name: LottieName; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let anim: { destroy(): void } | undefined;
    let cancelled = false;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    import("lottie-web").then(({ default: lottie }) => {
      if (cancelled || !ref.current) return;
      anim = lottie.loadAnimation({
        container: ref.current,
        renderer: "svg",
        loop: true,
        autoplay: !reduce,
        animationData: lottieAnimations[name](),
        rendererSettings: { preserveAspectRatio: "xMidYMid meet" },
      });
    });
    return () => {
      cancelled = true;
      anim?.destroy();
    };
  }, [name]);

  return <div ref={ref} className={`lottie lottie--${name} ${className}`} aria-hidden="true" />;
}
