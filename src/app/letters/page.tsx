import type { Metadata } from "next";
import { Suspense } from "react";
import { Flora, FloraDefs } from "@/components/Flora";
import { Lottie } from "@/components/Lottie";
import { LinkBuilder } from "@/components/letters/LinkBuilder";
import { LoginForm } from "@/components/letters/LoginForm";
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
  return (
    <>
      <LinkBuilder />
      <form action={logout} className="letters__logout">
        <button type="submit" className="lt-link">Keluar</button>
      </form>
    </>
  );
}
