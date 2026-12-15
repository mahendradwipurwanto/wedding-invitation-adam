"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Music } from "@/lib/music";
import { Petals } from "./Petals";
import { Dock } from "./Dock";

const OpenContext = createContext<() => void>(() => {});

/** Button on the cover that opens the envelope and starts the music. */
export function OpenButton({ children }: { children: ReactNode }) {
  const open = useContext(OpenContext);
  return (
    <button className="btn btn--primary" type="button" onClick={open}>
      {children}
    </button>
  );
}

type Stage = "closed" | "opening" | "open" | "done";

/**
 * Client shell: envelope state, music, scroll reveals, parallax,
 * falling petals and the floating controls. Sections are passed in as
 * (server-rendered) children.
 */
export function InvitationShell({ cover, children, musicSrc }: { cover: ReactNode; children: ReactNode; musicSrc: string }) {
  const [stage, setStage] = useState<Stage>("closed");
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const musicRef = useRef<Music | null>(null);
  const mainRef = useRef<HTMLElement>(null);
  const opened = stage === "open" || stage === "done";

  function open() {
    if (stage !== "closed") return;
    setStage("opening");
    musicRef.current ??= new Music(audioRef.current);
    musicRef.current.play().then(setPlaying);
    setTimeout(() => setStage("open"), 1100);
    setTimeout(() => setStage("done"), 3400);
  }

  function toggleMusic() {
    const m = musicRef.current;
    if (!m) return;
    if (m.playing) {
      m.pause();
      setPlaying(false);
    } else {
      m.play().then(setPlaying);
    }
  }

  // Lock scrolling until the envelope is opened.
  useEffect(() => {
    document.body.classList.toggle("is-locked", !opened);
    if (stage === "open") window.scrollTo(0, 0);
  }, [opened, stage]);

  // Self-drawing SVG strokes: normalise every path to length 1.
  useEffect(() => {
    document.querySelectorAll(".draw").forEach((p) => p.setAttribute("pathLength", "1"));
  }, []);

  // Reveal-on-scroll + draw-on-scroll, armed once the invitation is open.
  useEffect(() => {
    if (!opened || !mainRef.current) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          if (el.classList.contains("reveal")) {
            el.style.transitionDelay = `${el.dataset.delay ?? 0}ms`;
            el.classList.add("is-in");
          }
          el.querySelectorAll("svg").forEach((s) => s.querySelector(".draw") && s.classList.add("is-drawn"));
          io.unobserve(el);
        }
      },
      { threshold: 0.18, rootMargin: "0px 0px -6% 0px" }
    );
    mainRef.current.querySelectorAll(".reveal, .person__portrait, .arch").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [opened]);

  // Parallax florals.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const els = Array.from(document.querySelectorAll<HTMLElement>(".parallax"));
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        els.forEach((el) => (el.style.translate = `0 ${(y * Number(el.dataset.speed ?? 0)).toFixed(1)}px`));
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Pause music when the tab is hidden, resume when visible again.
  useEffect(() => {
    let resume = false;
    const onVis = () => {
      const m = musicRef.current;
      if (!m) return;
      if (document.hidden) {
        resume = m.playing;
        if (resume) m.pause();
      } else if (resume) {
        void m.play();
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  return (
    <OpenContext.Provider value={open}>
      <audio ref={audioRef} src={musicSrc} loop preload="auto" />
      <Petals active={opened} />

      {stage !== "done" && (
        <section
          id="cover"
          className={`cover${stage !== "closed" ? " is-opening" : ""}${opened ? " is-open" : ""}`}
          aria-label="Sampul undangan"
        >
          {cover}
        </section>
      )}

      <main ref={mainRef} className="main" aria-hidden={!opened}>
        {children}
      </main>

      {opened && (
        <>
          <button
            className={`music-btn${playing ? " is-playing" : ""}`}
            type="button"
            aria-label={playing ? "Jeda musik" : "Putar musik"}
            aria-pressed={playing}
            onClick={toggleMusic}
          >
            <span className="music-btn__disc">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 18V5l12-2v13" />
                <circle cx="6" cy="18" r="3" />
                <circle cx="18" cy="16" r="3" />
              </svg>
            </span>
            <span className="eq" aria-hidden="true"><i /><i /><i /></span>
          </button>
          <Dock />
        </>
      )}
    </OpenContext.Provider>
  );
}
