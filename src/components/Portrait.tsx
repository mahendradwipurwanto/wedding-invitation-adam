"use client";

import { useState } from "react";
import { Flora } from "./Flora";

/** Round portrait: shows the photo if it exists in /public, else a monogram initial. */
export function Portrait({ photo, initial, flip = false }: { photo: string; initial: string; flip?: boolean }) {
  const [hasPhoto, setHasPhoto] = useState(false);
  return (
    <div className="person__portrait">
      <svg className="person__ring" viewBox="0 0 220 220" aria-hidden="true">
        <circle className="draw" cx="110" cy="110" r="104" />
        <circle className="draw draw--gold dashed" cx="110" cy="110" r="94" />
      </svg>
      <div className={`person__photo${hasPhoto ? " has-photo" : ""}`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- optional file, may not exist */}
        <img src={photo} alt="" onLoad={() => setHasPhoto(true)} onError={() => setHasPhoto(false)} />
        <span className="person__initial">{initial}</span>
      </div>
      <Flora at="portrait" seed={flip ? 13 : 0} className={flip ? "flora--portrait-r" : ""} />
    </div>
  );
}
