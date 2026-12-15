import { Suspense } from "react";
import { wedding } from "@/lib/wedding";
import { Flora, GoldLines } from "./Flora";
import { Lottie } from "./Lottie";
import { GuestName } from "./GuestName";
import { OpenButton } from "./InvitationShell";

export function Cover() {
  return (
    <>
      <div className="cover__bg" />
      <Flora at="tl" />
      <Flora at="br" />
      <GoldLines at="tr" />
      <GoldLines at="bl" />

      <div className="envelope">
        <div className="envelope__flap" />
        <div className="envelope__body">
          <p className="cover__eyebrow">The Wedding of</p>
          <h1 className="script cover__names">
            {wedding.bride.nickname} <span className="amp">&amp;</span> {wedding.groom.nickname}
          </h1>
          <Lottie name="rings" />
          <p className="cover__date">{wedding.coverDate}</p>

          <div className="cover__guest">
            <span>Kepada Yth. Bapak/Ibu/Saudara/i</span>
            <strong>
              <Suspense fallback="Tamu Undangan">
                <GuestName />
              </Suspense>
            </strong>
            <small>Mohon maaf apabila ada kesalahan penulisan nama/gelar</small>
          </div>

          <OpenButton>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 7l9 6 9-6M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" />
            </svg>
            Buka Undangan
          </OpenButton>
        </div>
        <div className="envelope__seal" aria-hidden="true">
          <span className="script">{wedding.monogram}</span>
        </div>
      </div>
    </>
  );
}
