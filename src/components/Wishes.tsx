"use client";

import { useEffect, useMemo, useRef, useSyncExternalStore, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";

/**
 * Guest wishes. Stored in this browser's localStorage only — swap `save`/`read`
 * for a fetch to a backend (Route Handler + database) to share them with everyone.
 */
type Wish = { name: string; attend: string; message: string; ts: number };

const ATTEND = [
  { value: "Hadir", label: "Insya Allah Hadir", icon: "🤍" },
  { value: "Belum Pasti", label: "Masih Ragu", icon: "🤔" },
  { value: "Tidak Hadir", label: "Berhalangan Hadir", icon: "🙏" },
];

const KEY = "keke-adam-wishes";
const EVENT = "wishes:change";

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVENT, cb);
  };
}
const read = () => {
  try {
    return localStorage.getItem(KEY) ?? "[]";
  } catch {
    return "[]";
  }
};
function save(list: Wish[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, 100)));
  } catch {
    /* storage full or blocked */
  }
  window.dispatchEvent(new Event(EVENT));
}

function timeAgo(ts: number) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return "baru saja";
  if (s < 3600) return `${Math.floor(s / 60)} menit lalu`;
  if (s < 86400) return `${Math.floor(s / 3600)} jam lalu`;
  return `${Math.floor(s / 86400)} hari lalu`;
}

export function Wishes() {
  const raw = useSyncExternalStore(subscribe, read, () => "[]");
  const wishes = useMemo<Wish[]>(() => {
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }, [raw]);

  // Prefill the name with the invited guest (?to=…)
  const params = useSearchParams();
  const nameRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const guest = (params.get("to") ?? params.get("kpd") ?? "").trim().slice(0, 50);
    if (guest && nameRef.current && !nameRef.current.value) nameRef.current.value = guest;
  }, [params]);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const wish: Wish = {
      name: String(fd.get("name") ?? "").trim().slice(0, 50),
      attend: String(fd.get("attend") ?? ""),
      message: String(fd.get("message") ?? "").trim().slice(0, 400),
      ts: Date.now(),
    };
    if (!wish.name || !wish.message) return;
    save([wish, ...wishes]);
    (form.elements.namedItem("message") as HTMLTextAreaElement).value = "";
    window.dispatchEvent(new Event("petals:burst"));
  }

  return (
    <>
      <form className="wish-form card reveal" data-anim="fade-up" onSubmit={onSubmit}>
        <label>
          Nama
          <input name="name" ref={nameRef} required maxLength={50} autoComplete="name" />
        </label>
        <fieldset className="attend">
          <legend>Kehadiran</legend>
          <div className="attend__options">
            {ATTEND.map((o) => (
              <label key={o.value} className="attend__opt">
                <input type="radio" name="attend" value={o.value} defaultChecked={o.value === "Hadir"} required />
                <span className="attend__dot" aria-hidden="true" />
                <span className="attend__label">
                  <span className="attend__icon" aria-hidden="true">{o.icon}</span>
                  {o.label}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <label>
          Ucapan &amp; Doa
          <textarea name="message" rows={3} required maxLength={400} placeholder="Tuliskan doa terbaik untuk kedua mempelai…" />
        </label>
        <button className="btn btn--primary" type="submit">Kirim Ucapan</button>
      </form>

      <ul className="wish-list" aria-live="polite">
        {wishes.length === 0 ? (
          <li className="empty">Jadilah yang pertama mengirimkan doa untuk Keke &amp; Adam 🤍</li>
        ) : (
          wishes.map((w, i) => (
            <li key={w.ts + w.name} style={{ animationDelay: `${Math.min(i, 6) * 60}ms` }}>
              <b>{w.name}</b>
              <em>{w.attend}</em>
              <small className="wish-time"> · {timeAgo(w.ts)}</small>
              <p>{w.message}</p>
            </li>
          ))
        )}
      </ul>
    </>
  );
}
