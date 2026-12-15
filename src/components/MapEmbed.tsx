"use client";

import { useEffect, useRef } from "react";

/** Google Maps iframe that only loads when scrolled near. */
export function MapEmbed({ src, title }: { src: string; title: string }) {
  const ref = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          el.src = src;
          io.disconnect();
        }
      },
      { rootMargin: "400px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [src]);
  return <iframe ref={ref} title={title} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />;
}
