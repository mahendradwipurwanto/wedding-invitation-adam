import type { Metadata } from "next";
import { Suspense } from "react";
import { Flora, FloraDefs } from "@/components/Flora";
import { Lottie } from "@/components/Lottie";
import { Guide } from "@/components/letters/Guide";
import { LinkBuilder } from "@/components/letters/LinkBuilder";
import { LoginForm } from "@/components/letters/LoginForm";
import { getLetterSettings, listGuests } from "@/lib/db";
import { isAuthed } from "@/lib/letters-auth";
import { wedding } from "@/lib/wedding";
import { logout } from "./actions";

export const metadata: Metadata = {
  title: "Kirim Undangan · Keke & Adam",
  robots: { index: false, follow: false },
};

export default function LettersPage() {
  return (
    <div className="letters">
      <FloraDefs />
      <Flora at="tl" seed={41} small />
      <Flora at="br" seed={42} small />
      <header className="letters__head">
        <Lottie name="letter" />
        <p className="eyebrow">Kirim Undangan</p>
        <h1 className="script letters__title">
          {wedding.bride.nickname} <span className="amp">&amp;</span> {wedding.groom.nickname}
        </h1>
      </header>
      <Suspense fallback={<div className="card letters__loading">Memuat…</div>}>
        <Gate />
      </Suspense>
    </div>
  );
}

async function Gate() {
  if (!(await isAuthed())) return <LoginForm configured={!!process.env.LETTERS_PASSWORD} />;
  let initial;
  try {
    const [guests, settings] = await Promise.all([listGuests(), getLetterSettings()]);
    initial = { guests, template: settings.template, base: settings.base };
  } catch (e) {
    console.error("[letters] database unavailable", e);
    return (
      <div className="card lt-login">
        <p className="lt-alert">
          Database belum bisa diakses. Periksa <code>DATABASE_URL</code> lalu muat ulang halaman.
        </p>
      </div>
    );
  }
  return (
    <>
      <Guide />
      <LinkBuilder initial={initial} />
      <form action={logout} className="letters__logout">
        <button type="submit" className="lt-link">Keluar</button>
      </form>
    </>
  );
}
