"use client";

import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { wedding } from "@/lib/wedding";

/* ---------------------------------------------------------------
   Data (kept in this browser's localStorage, never sent anywhere)
---------------------------------------------------------------- */
type Guest = { id: string; name: string; phone: string; sent: boolean };
type Data = { guests: Guest[]; template: string; base: string };

const DEFAULT_TEMPLATE = `Assalamu'alaikum Warahmatullahi Wabarakatuh

Kepada Yth.
Bapak/Ibu/Saudara/i *{nama}*

Tanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara resepsi pernikahan kami:

*${wedding.bride.name} (${wedding.bride.nickname}) & ${wedding.groom.name} (${wedding.groom.nickname})*

📅 ${wedding.longDate}
⏰ ${wedding.resepsi.time.replace("Pukul ", "")}
📍 ${wedding.resepsi.place}

Info lengkap, lokasi & ucapan:
{link}

Merupakan suatu kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.

Wassalamu'alaikum Warahmatullahi Wabarakatuh

Kami yang berbahagia,
${wedding.couple}`;

const KEY = "keke-adam-letters";
const EVENT = "letters:change";
const EMPTY: Data = { guests: [], template: DEFAULT_TEMPLATE, base: "" };

let cacheRaw: string | null | undefined;
let cacheVal: Data = EMPTY;

function getSnapshot(): Data {
  let raw: string | null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return cacheVal;
  }
  if (raw !== cacheRaw) {
    cacheRaw = raw;
    try {
      cacheVal = raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
    } catch {
      cacheVal = EMPTY;
    }
  }
  return cacheVal;
}
function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVENT, cb);
  };
}
function update(fn: (d: Data) => Data) {
  const next = fn(getSnapshot());
  const raw = JSON.stringify(next);
  cacheRaw = raw;
  cacheVal = next;
  try {
    localStorage.setItem(KEY, raw);
  } catch {
    /* storage blocked: keep in memory */
  }
  window.dispatchEvent(new Event(EVENT));
}
const noop = () => () => {};

/* ---------------------------------------------------------------
   Helpers
---------------------------------------------------------------- */
/** 0812… / +62 812… / 812… → 62812… ; returns "" when it doesn't look like a phone number. */
export function normalizePhone(raw: string) {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("0")) d = "62" + d.slice(1);
  else if (d.startsWith("8")) d = "62" + d;
  return d.length >= 10 && d.length <= 15 ? d : "";
}

const PHONE_TAIL = /^(.*?)[\s,;|:\t–—-]*((?:\+|\()?\d[\d\s().-]{7,})\s*$/;
const PHONE_HEAD = /^\s*((?:\+|\()?\d[\d\s().-]{7,})[\s,;|:\t–—-]+(.+)$/;

/** One guest per line: "Nama", "Nama, 0812…", "Nama - +62 812…", "0812… Nama". */
export function parseLines(text: string) {
  const out: { name: string; phone: string }[] = [];
  for (const line of text.split(/\r?\n/)) {
    const l = line.trim();
    if (!l) continue;
    let name = l;
    let phone = "";
    const tail = l.match(PHONE_TAIL);
    const head = l.match(PHONE_HEAD);
    if (tail && tail[1].trim() && normalizePhone(tail[2])) {
      name = tail[1];
      phone = normalizePhone(tail[2]);
    } else if (head && normalizePhone(head[1])) {
      name = head[2];
      phone = normalizePhone(head[1]);
    }
    name = name.replace(/^[\s\d.)-]+(?=\D)/, "").replace(/[\s,;|:–—-]+$/, "").trim().slice(0, 60);
    if (name) out.push({ name, phone });
  }
  return out;
}

const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const prettyPhone = (p: string) => (p ? "+" + p.replace(/^(\d{2})(\d{3})(\d{4})(\d+)$/, "$1 $2-$3-$4") : "");

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Clipboard API needs https — fall back for http://192.168.x.x on phones
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:-1000px;opacity:0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {}
    ta.remove();
    return ok;
  }
}

/* ---------------------------------------------------------------
   Component
---------------------------------------------------------------- */
type Filter = "all" | "todo" | "sent";

export function LinkBuilder() {
  const data = useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);
  const origin = useSyncExternalStore(noop, () => location.origin, () => "");
  const base = (data.base.trim() || origin).replace(/\/+$/, "");

  const [bulk, setBulk] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ text: string; n: number } | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  const parsed = useMemo(() => parseLines(bulk), [bulk]);
  const parsedPhones = parsed.filter((p) => p.phone).length;

  const linkFor = (g: Pick<Guest, "name">) => `${base}/?to=${encodeURIComponent(g.name)}`;
  const messageFor = (g: Guest) => data.template.replaceAll("{nama}", g.name).replaceAll("{link}", linkFor(g));
  // wa.me/<number> opens that chat; wa.me/ without a number lets the sender pick a contact
  const waUrl = (g: Guest) => `https://wa.me/${g.phone}?text=${encodeURIComponent(messageFor(g))}`;

  const guests = data.guests;
  const sentCount = guests.filter((g) => g.sent).length;
  const visible = guests.filter((g) => {
    if (filter === "todo" && g.sent) return false;
    if (filter === "sent" && !g.sent) return false;
    const q = query.trim().toLowerCase();
    return !q || g.name.toLowerCase().includes(q) || g.phone.includes(q.replace(/\D/g, "") || "\u0000");
  });
  const nextUnsent = guests.find((g) => !g.sent);
  const preview = guests.find((g) => g.id === previewId) ?? guests[0] ?? null;

  function notify(text: string) {
    window.clearTimeout(toastTimer.current);
    setToast((t) => ({ text, n: (t?.n ?? 0) + 1 }));
    toastTimer.current = window.setTimeout(() => setToast(null), 2200);
  }
  async function copy(text: string, label: string) {
    notify((await copyText(text)) ? `${label} disalin ✓` : "Gagal menyalin — salin manual ya");
  }

  function addBulk() {
    if (!parsed.length) return;
    let added = 0;
    let skipped = 0;
    update((d) => {
      const seen = new Set(d.guests.map((g) => g.name.toLowerCase() + "|" + g.phone));
      const fresh: Guest[] = [];
      for (const p of parsed) {
        const k = p.name.toLowerCase() + "|" + p.phone;
        if (seen.has(k)) {
          skipped++;
          continue;
        }
        seen.add(k);
        fresh.push({ id: newId(), name: p.name, phone: p.phone, sent: false });
      }
      added = fresh.length;
      return { ...d, guests: [...d.guests, ...fresh] };
    });
    setBulk("");
    notify(`${added} tamu ditambahkan${skipped ? ` · ${skipped} duplikat dilewati` : ""}`);
  }

  const patch = (id: string, p: Partial<Guest>) =>
    update((d) => ({ ...d, guests: d.guests.map((g) => (g.id === id ? { ...g, ...p } : g)) }));
  const remove = (id: string) => update((d) => ({ ...d, guests: d.guests.filter((g) => g.id !== id) }));

  function exportCsv() {
    const esc = (s: string) => `"${s.replace(/"/g, '""')}"`;
    const rows = [["Nama", "WhatsApp", "Tautan", "Terkirim"], ...guests.map((g) => [g.name, g.phone, linkFor(g), g.sent ? "Ya" : "Belum"])];
    const blob = new Blob(["﻿" + rows.map((r) => r.map(esc).join(",")).join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "daftar-tamu-keke-adam.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  return (
    <div className="lt-grid">
      {/* ------------ left: inputs ------------ */}
      <div className="lt-col">
        <section className="card lt-card">
          <h2 className="lt-h">
            <span className="lt-step">1</span> Tambah Tamu
          </h2>
          <p className="lt-muted">
            Satu tamu per baris. Nomor WhatsApp opsional — tulis setelah nama, dipisah koma atau spasi.
          </p>
          <textarea
            className="lt-input lt-bulk"
            rows={6}
            value={bulk}
            onChange={(e) => setBulk(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) addBulk();
            }}
            placeholder={"Bapak Budi Santoso, 081234567890\nIbu Sari & Keluarga - 0857 1234 5678\nKeluarga Besar Pak RT\nMas Dimas +62 813-3333-4444"}
            spellCheck={false}
          />
          <div className="lt-row">
            <small className="lt-muted">
              {parsed.length ? (
                <>
                  <b>{parsed.length}</b> nama · <b>{parsedPhones}</b> nomor WA terbaca
                </>
              ) : (
                "Tempel daftar dari Excel / catatan juga bisa"
              )}
            </small>
            <button className="btn btn--primary lt-btn-sm" type="button" onClick={addBulk} disabled={!parsed.length}>
              Tambahkan
            </button>
          </div>
          {parsed.length > 0 && (
            <ul className="lt-chips" aria-label="Pratinjau">
              {parsed.slice(0, 12).map((p, i) => (
                <li key={i} className={p.phone ? "has-phone" : ""}>
                  {p.name}
                  {p.phone && <em> · {prettyPhone(p.phone)}</em>}
                </li>
              ))}
              {parsed.length > 12 && <li>+{parsed.length - 12} lagi</li>}
            </ul>
          )}
        </section>

        <section className="card lt-card">
          <h2 className="lt-h">
            <span className="lt-step">2</span> Pesan WhatsApp
          </h2>
          <p className="lt-muted">
            Gunakan <code>{"{nama}"}</code> untuk nama tamu dan <code>{"{link}"}</code> untuk tautan undangan.
          </p>
          <textarea
            className="lt-input lt-template"
            rows={10}
            value={data.template}
            onChange={(e) => update((d) => ({ ...d, template: e.target.value }))}
          />
          <div className="lt-row">
            <span className="lt-tags">
              {["{nama}", "{link}"].map((t) => (
                <button key={t} type="button" className="lt-tag" onClick={() => update((d) => ({ ...d, template: d.template + t }))}>
                  + {t}
                </button>
              ))}
            </span>
            <button type="button" className="lt-link" onClick={() => update((d) => ({ ...d, template: DEFAULT_TEMPLATE }))}>
              Kembalikan default
            </button>
          </div>

          <label className="lt-field lt-field--base">
            <span>Alamat Undangan</span>
            <input
              className="lt-input"
              value={data.base}
              placeholder={origin || "https://keke-adam.vercel.app"}
              onChange={(e) => update((d) => ({ ...d, base: e.target.value }))}
              inputMode="url"
              spellCheck={false}
            />
            <small className="lt-muted">Kosongkan untuk memakai alamat situs ini. Isi dengan domain final setelah online.</small>
          </label>
        </section>
      </div>

      {/* ------------ right: list ------------ */}
      <div className="lt-col">
        <section className="card lt-card lt-list-card">
          <div className="lt-list-head">
            <h2 className="lt-h">
              <span className="lt-step">3</span> Kirim Undangan
            </h2>
            <div className="lt-progress" aria-label={`${sentCount} dari ${guests.length} terkirim`}>
              <span style={{ width: guests.length ? `${(sentCount / guests.length) * 100}%` : 0 }} />
              <b>
                {sentCount}/{guests.length}
              </b>
            </div>
          </div>

          {guests.length > 0 && (
            <>
              <div className="lt-toolbar">
                <input
                  className="lt-input lt-search"
                  type="search"
                  placeholder="Cari nama / nomor…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <div className="lt-seg" role="radiogroup" aria-label="Saring">
                  {(
                    [
                      ["all", `Semua ${guests.length}`],
                      ["todo", `Belum ${guests.length - sentCount}`],
                      ["sent", `Terkirim ${sentCount}`],
                    ] as const
                  ).map(([v, label]) => (
                    <button key={v} type="button" role="radio" aria-checked={filter === v} className={filter === v ? "is-on" : ""} onClick={() => setFilter(v)}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="lt-actions">
                {nextUnsent ? (
                  <a
                    className="btn lt-wa lt-btn-sm"
                    href={waUrl(nextUnsent)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => patch(nextUnsent.id, { sent: true })}
                  >
                    <WaIcon /> Kirim berikutnya: {nextUnsent.name}
                  </a>
                ) : (
                  <span className="lt-done">🎉 Semua undangan sudah terkirim</span>
                )}
                <button
                  type="button"
                  className="lt-tag"
                  onClick={() => copy(guests.map((g) => `${g.name}: ${linkFor(g)}`).join("\n"), "Semua tautan")}
                >
                  Salin semua tautan
                </button>
                <button type="button" className="lt-tag" onClick={exportCsv}>
                  Unduh CSV
                </button>
                <button
                  type="button"
                  className="lt-tag lt-tag--danger"
                  onClick={() => {
                    if (confirm(`Hapus semua ${guests.length} tamu dari daftar?`)) update((d) => ({ ...d, guests: [] }));
                  }}
                >
                  Hapus semua
                </button>
              </div>
            </>
          )}

          {guests.length === 0 ? (
            <div className="lt-empty">
              <svg viewBox="0 0 64 48" aria-hidden="true">
                <rect x="4" y="8" width="56" height="36" rx="5" />
                <path d="M4 12l28 20 28-20" />
              </svg>
              <p>Belum ada tamu. Tambahkan nama di langkah 1 untuk membuat tautan undangan pribadi.</p>
            </div>
          ) : visible.length === 0 ? (
            <p className="lt-muted lt-center">Tidak ada yang cocok.</p>
          ) : (
            <ul className="lt-list">
              {visible.map((g, i) => (
                <li
                  key={g.id}
                  className={`lt-item${g.sent ? " is-sent" : ""}${preview?.id === g.id ? " is-preview" : ""}`}
                  style={{ animationDelay: `${Math.min(i, 10) * 35}ms` }}
                >
                  <label className="lt-check" title={g.sent ? "Tandai belum terkirim" : "Tandai terkirim"}>
                    <input type="checkbox" checked={g.sent} onChange={(e) => patch(g.id, { sent: e.target.checked })} />
                    <span aria-hidden="true" />
                  </label>
                  <div className="lt-item__main">
                    <input
                      className="lt-inline lt-inline--name"
                      value={g.name}
                      aria-label="Nama tamu"
                      onChange={(e) => patch(g.id, { name: e.target.value.slice(0, 60) })}
                      onFocus={() => setPreviewId(g.id)}
                    />
                    <PhoneInput value={g.phone} onCommit={(phone) => patch(g.id, { phone })} />
                  </div>
                  <div className="lt-item__btns">
                    <button type="button" className="lt-icon" title="Salin tautan" onClick={() => copy(linkFor(g), "Tautan")}>
                      <LinkIcon />
                    </button>
                    <button type="button" className="lt-icon" title="Salin pesan" onClick={() => copy(messageFor(g), "Pesan")}>
                      <CopyIcon />
                    </button>
                    <button type="button" className="lt-icon" title="Pratinjau pesan" onClick={() => setPreviewId(g.id)}>
                      <EyeIcon />
                    </button>
                    <a
                      className="lt-icon lt-icon--wa"
                      title={g.phone ? `Kirim ke ${prettyPhone(g.phone)}` : "Kirim via WhatsApp (pilih kontak)"}
                      href={waUrl(g)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => patch(g.id, { sent: true })}
                    >
                      <WaIcon />
                    </a>
                    <button type="button" className="lt-icon lt-icon--del" title="Hapus" onClick={() => remove(g.id)}>
                      <XIcon />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {preview && (
          <section className="card lt-card lt-preview">
            <h3 className="lt-h lt-h--sm">Pratinjau untuk {preview.name}</h3>
            <div className="lt-bubble">
              <WaFormatted text={messageFor(preview)} />
              <span className="lt-bubble__meta">✓✓</span>
            </div>
            <a className="lt-open" href={linkFor(preview)} target="_blank" rel="noopener noreferrer">
              Buka undangan {preview.name} ↗
            </a>
          </section>
        )}
      </div>

      {toast && (
        <div className="lt-toast" key={toast.n} role="status">
          {toast.text}
        </div>
      )}
    </div>
  );
}

/** Phone field that normalises on blur, so typing isn't interrupted. */
function PhoneInput({ value, onCommit }: { value: string; onCommit: (v: string) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  const invalid = draft !== null && draft.trim() !== "" && !normalizePhone(draft);
  return (
    <input
      className={`lt-inline lt-inline--phone${invalid ? " is-invalid" : ""}`}
      value={draft ?? prettyPhone(value)}
      placeholder="+ nomor WhatsApp (opsional)"
      inputMode="tel"
      aria-label="Nomor WhatsApp"
      onFocus={() => setDraft(prettyPhone(value))}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => {
        if (draft !== null && (draft.trim() === "" || normalizePhone(draft))) onCommit(normalizePhone(draft));
        setDraft(null);
      }}
    />
  );
}

/** Renders WhatsApp-style *bold* and _italic_ in the preview bubble. */
function WaFormatted({ text }: { text: string }) {
  const parts = text.split(/(\*[^*\n]+\*|_[^_\n]+_|https?:\/\/\S+)/g);
  return (
    <p>
      {parts.map((p, i) =>
        /^\*[^*]+\*$/.test(p) ? (
          <b key={i}>{p.slice(1, -1)}</b>
        ) : /^_[^_]+_$/.test(p) ? (
          <i key={i}>{p.slice(1, -1)}</i>
        ) : /^https?:\/\//.test(p) ? (
          <u key={i}>{p}</u>
        ) : (
          p
        ),
      )}
    </p>
  );
}

/* icons */
const WaIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="lt-svg-fill">
    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.1 5.1 0 0 0 1.1 2.7 11.7 11.7 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.5-.3Z" />
  </svg>
);
const LinkIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4l-1.1 1.1" />
    <path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.2a4.5 4.5 0 0 0 6.4 6.4l1.1-1.1" />
  </svg>
);
const CopyIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <rect x="9" y="9" width="11" height="11" rx="2" />
    <path d="M5 15V6a2 2 0 0 1 2-2h8" />
  </svg>
);
const EyeIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);
const XIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);
