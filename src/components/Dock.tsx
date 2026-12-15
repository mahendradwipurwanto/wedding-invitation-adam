"use client";

import { useEffect, useState } from "react";

const ITEMS = [
  { id: "home", label: "Beranda", d: "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" },
  { id: "couple", label: "Mempelai", d: "M12 21s-8-5.3-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.7-8 11-8 11z" },
  { id: "events", label: "Acara", d: "M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" },
  { id: "wishes", label: "Ucapan", d: "M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" },
];
// Sections without their own dock icon highlight the nearest one.
const ALIAS: Record<string, string> = { quote: "home", countdown: "events", closing: "wishes" };

export function Dock() {
  const [active, setActive] = useState("home");

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(ALIAS[e.target.id] ?? e.target.id);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    document.querySelectorAll(".main > section[id]").forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  return (
    <nav className="dock" aria-label="Navigasi undangan">
      {ITEMS.map((it) => (
        <a key={it.id} href={`#${it.id}`} aria-label={it.label} className={active === it.id ? "is-active" : undefined}>
          <svg viewBox="0 0 24 24"><path d={it.d} /></svg>
        </a>
      ))}
    </nav>
  );
}
