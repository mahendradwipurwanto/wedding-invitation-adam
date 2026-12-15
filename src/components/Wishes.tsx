"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";

/**
 * Guest wishes, shared by everyone: read from / written to PostgreSQL via /api/wishes.
 */
type Wish = { id: number; name: string; attend: string; message: string; createdAt: string };

const ATTEND = [
  { value: "Hadir", label: "Insya Allah Hadir", icon: "🤍" },
  { value: "Belum Pasti", label: "Masih Ragu", icon: "🤔" },
  { value: "Tidak Hadir", label: "Berhalangan Hadir", icon: "🙏" },
];
const REFRESH_MS = 30_000;

function timeAgo(iso: string) {
  const s = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return "baru saja";
  if (s < 3600) return `${Math.floor(s / 60)} menit lalu`;
  if (s < 86400) return `${Math.floor(s / 3600)} jam lalu`;
  return `${Math.floor(s / 86400)} hari lalu`;
}

export function Wishes() {
  const [wishes, setWishes] = useState<Wish[] | null>(null); // null = loading
  const [loadError, setLoadError] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/wishes", { cache: "no-store" });
      if (!res.ok) throw new Error(String(res.status));
      const data: { wishes: Wish[] } = await res.json();
      setWishes(data.wishes);
      setLoadError(false);
    } catch {
      setLoadError(true);
      setWishes((w) => w ?? []);
    }
  }, []);

  // Initial load + gentle refresh while the tab is visible, so new wishes from other guests appear
  useEffect(() => {
    const first = setTimeout(load, 0);
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") load();
    }, REFRESH_MS);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [load]);

  // Prefill the name with the invited guest (?to=…)
  const params = useSearchParams();
  const nameRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const guest = (params.get("to") ?? params.get("kpd") ?? "").trim().slice(0, 50);
    if (guest && nameRef.current && !nameRef.current.value) nameRef.current.value = guest;
  }, [params]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    const form = e.currentTarget;
    const fd = new FormData(form);
    const payload = {
      name: String(fd.get("name") ?? "").trim().slice(0, 50),
      attend: String(fd.get("attend") ?? ""),
      message: String(fd.get("message") ?? "").trim().slice(0, 400),
    };
    if (!payload.name || !payload.message) return;

    setSending(true);
    setSendError("");
    try {
      const res = await fetch("/api/wishes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data: { wish?: Wish | null; error?: string } = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Gagal mengirim ucapan. Coba lagi.");
      const wish = data.wish;
      if (wish) setWishes((list) => [wish, ...(list ?? []).filter((w) => w.id !== wish.id)]);
      (form.elements.namedItem("message") as HTMLTextAreaElement).value = "";
      window.dispatchEvent(new Event("petals:burst"));
    } catch (err) {
      setSendError(err instanceof Error ? err.message : "Gagal mengirim ucapan. Coba lagi.");
    } finally {
      setSending(false);
    }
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
        {sendError && (
          <p className="wish-error" role="alert">
            {sendError}
          </p>
        )}
        <button className="btn btn--primary" type="submit" disabled={sending}>
          {sending ? "Mengirim…" : "Kirim Ucapan"}
        </button>
      </form>

      <ul className="wish-list" aria-live="polite" aria-busy={wishes === null}>
        {wishes === null ? (
          <li className="empty">Memuat ucapan…</li>
        ) : wishes.length === 0 ? (
          <li className="empty">
            {loadError ? "Ucapan belum bisa dimuat. Coba muat ulang halaman." : "Jadilah yang pertama mengirimkan doa untuk Keke & Adam 🤍"}
          </li>
        ) : (
          wishes.map((w, i) => (
            <li key={w.id} style={{ animationDelay: `${Math.min(i, 6) * 60}ms` }}>
              <b>{w.name}</b>
              <em>{w.attend}</em>
              <small className="wish-time"> · {timeAgo(w.createdAt)}</small>
              <p>{w.message}</p>
            </li>
          ))
        )}
      </ul>
    </>
  );
}
