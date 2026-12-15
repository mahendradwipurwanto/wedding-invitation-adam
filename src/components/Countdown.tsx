"use client";

import { useSyncExternalStore } from "react";

function subscribe(cb: () => void) {
  const id = setInterval(cb, 1000);
  return () => clearInterval(id);
}
const nowSeconds = () => Math.floor(Date.now() / 1000);
const serverNow = () => null;

export function Countdown({ target }: { target: string }) {
  const now = useSyncExternalStore(subscribe, nowSeconds, serverNow);
  const end = Math.floor(new Date(target).getTime() / 1000);
  let left = now === null ? null : Math.max(0, end - now);

  if (left === 0) {
    return <p className="countdown__done">Alhamdulillah, hari bahagia telah tiba ✨</p>;
  }

  const parts: [string, number | null][] = [];
  if (left === null) {
    parts.push(["Hari", null], ["Jam", null], ["Menit", null], ["Detik", null]);
  } else {
    const d = Math.floor(left / 86400); left %= 86400;
    const h = Math.floor(left / 3600); left %= 3600;
    const m = Math.floor(left / 60);
    parts.push(["Hari", d], ["Jam", h], ["Menit", m], ["Detik", left % 60]);
  }

  return (
    <div className="timer reveal" data-anim="zoom" data-delay="200" role="timer" aria-label="Hitung mundur menuju resepsi">
      {parts.map(([label, v]) => {
        const txt = v === null ? "--" : String(v).padStart(2, "0");
        return (
          <div className="timer__box" key={label}>
            {/* key on the value re-mounts the digit so the tick animation replays */}
            <b key={txt} className="tick">{txt}</b>
            <span>{label}</span>
          </div>
        );
      })}
    </div>
  );
}
