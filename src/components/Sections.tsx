import { Suspense, type CSSProperties } from "react";
import { wedding, calendarUrl, mapsUrl, mapsEmbedUrl } from "@/lib/wedding";
import { Flora, GoldLines } from "./Flora";
import { Lottie } from "./Lottie";
import { Countdown } from "./Countdown";
import { Portrait } from "./Portrait";
import { MapEmbed } from "./MapEmbed";
import { Wishes } from "./Wishes";

const { bride, groom, akad, resepsi } = wedding;

const STARS = [
  ["12%", "18%", "0s"], ["82%", "12%", ".8s"], ["70%", "30%", "1.6s"], ["25%", "36%", "2.2s"], ["50%", "8%", "1.1s"],
];

/* ---------------------------------- HERO ---------------------------------- */
export function Hero() {
  return (
    <section className="section hero" id="home">
      <div className="hero__sky" aria-hidden="true">
        {STARS.map(([x, y, d]) => (
          <span key={x} className="star" style={{ "--x": x, "--y": y, "--d": d } as CSSProperties} />
        ))}
      </div>
      <Flora at="tl" speed={0.15} />
      <Flora at="tr" speed={0.25} />
      <Flora at="bl" speed={-0.1} />
      <Flora at="br" speed={-0.2} />

      <div className="arch reveal" data-anim="zoom">
        <svg className="arch__frame" viewBox="0 0 320 440" aria-hidden="true">
          <path className="draw" d="M20 440 V170 C20 80 90 20 160 20 C230 20 300 80 300 170 V440" />
          <path className="draw draw--gold" d="M34 440 V172 C34 92 96 34 160 34 C224 34 286 92 286 172 V440" />
        </svg>
        <div className="arch__inner">
          <p className="bismillah reveal" data-anim="fade" data-delay="200">بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ</p>
          <p className="eyebrow reveal" data-anim="fade-up" data-delay="350">The Wedding of</p>
          <h2 className="script hero__names reveal" data-anim="fade-up" data-delay="500">
            {bride.nickname}
            <br />
            <span className="amp">&amp;</span> {groom.nickname}
          </h2>
          <div className="divider reveal" data-anim="fade" data-delay="650"><span /><i>❦</i><span /></div>
          <p className="hero__date reveal" data-anim="fade-up" data-delay="800">{wedding.longDate}</p>
        </div>
      </div>

      <div className="scroll-hint" aria-hidden="true">
        <Lottie name="scroll" />
        <span>Gulir ke bawah</span>
      </div>
    </section>
  );
}

/* ---------------------------------- QUOTE --------------------------------- */
export function Quote() {
  return (
    <section className="section quote" id="quote">
      <Flora at="tr" small seed={3} />
      <div className="card card--glass reveal" data-anim="fade-up">
        <Lottie name="heart" />
        <p className="arabic reveal" data-anim="fade" data-delay="150" lang="ar">
          وَمِنْ اٰيٰتِهٖٓ اَنْ خَلَقَ لَكُمْ مِّنْ اَنْفُسِكُمْ اَزْوَاجًا لِّتَسْكُنُوْٓا اِلَيْهَا وَجَعَلَ بَيْنَكُمْ مَّوَدَّةً وَّرَحْمَةً ۗاِنَّ فِيْ ذٰلِكَ لَاٰيٰتٍ لِّقَوْمٍ يَّتَفَكَّرُوْنَ
        </p>
        <p className="quote__text reveal" data-anim="fade-up" data-delay="300">
          “Di antara tanda-tanda (kebesaran)-Nya ialah bahwa Dia menciptakan pasangan-pasangan untukmu dari (jenis) dirimu sendiri agar
          kamu merasa tenteram kepadanya. Dia menjadikan di antara kamu rasa cinta dan kasih sayang. Sesungguhnya pada yang demikian itu
          benar-benar terdapat tanda-tanda (kebesaran Allah) bagi kaum yang berpikir.”
        </p>
        <p className="quote__src reveal" data-anim="fade" data-delay="450">— QS. Ar-Rum : 21 —</p>
      </div>
    </section>
  );
}

/* ---------------------------------- COUPLE -------------------------------- */
function Person({ p, anim, flip }: { p: typeof bride | typeof groom; anim: "left" | "right"; flip?: boolean }) {
  return (
    <article className="person reveal" data-anim={anim}>
      <Portrait photo={p.photo} initial={p.initial} flip={flip} />
      <h3 className="person__name">{p.name}</h3>
      <p className="person__nick script">{p.nickname}</p>
      <p className="person__parent">
        {p.childOrder} dari
        <br />
        <strong>{p.father}</strong> &amp; <strong>{p.mother}</strong>
      </p>
    </article>
  );
}

export function Couple() {
  return (
    <section className="section couple" id="couple">
      <Flora at="bl" small seed={5} />
      <header className="section__head">
        <p className="script salam reveal" data-anim="fade-up">Assalamu&apos;alaikum Warahmatullahi Wabarakatuh</p>
        <p className="lead reveal" data-anim="fade-up" data-delay="150">
          Maha Suci Allah SWT, yang telah menciptakan makhluk-Nya berpasang-pasangan. Ya Allah, semoga ridho-Mu tercurah mengiringi
          pernikahan kami:
        </p>
      </header>

      <Person p={bride} anim="left" />
      <div className="and reveal" data-anim="zoom">
        <span className="line" />
        <Lottie name="heart" className="lottie--heart-sm" />
        <span className="line" />
      </div>
      <Person p={groom} anim="right" flip />

      <p className="lead lead--italic reveal" data-anim="fade-up">
        Untuk mengikuti Sunnah Rasul-Mu membentuk rumah tangga yang
        <br />
        <strong>Sakinah, Mawaddah, Warahmah</strong>
      </p>
    </section>
  );
}

/* -------------------------------- COUNTDOWN ------------------------------- */
export function CountdownSection() {
  return (
    <section className="section countdown" id="countdown">
      <div className="countdown__bg" aria-hidden="true" />
      <p className="eyebrow eyebrow--light reveal" data-anim="fade-up">Menuju Hari Bahagia</p>
      <h2 className="script countdown__title reveal" data-anim="fade-up" data-delay="100">Save The Date</h2>
      <Countdown target={resepsi.start} />
      <a className="btn btn--light reveal" data-anim="fade-up" data-delay="300" href={calendarUrl} target="_blank" rel="noopener noreferrer">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM12 12v5M9.5 14.5h5" />
        </svg>
        Simpan ke Kalender
      </a>
    </section>
  );
}

/* ---------------------------------- EVENTS -------------------------------- */
const ClockIcon = () => (
  <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
);
const PinIcon = () => (
  <svg viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
);

function MosqueIllustration() {
  return (
    <svg viewBox="0 0 200 140" className="ill-mosque">
      <defs>
        <linearGradient id="gMosque" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a52b4" /><stop offset="1" stopColor="#1f2a6b" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="132" rx="92" ry="6" fill="#dbe7f7" />
      <rect x="22" y="50" width="12" height="82" rx="2" fill="url(#gMosque)" />
      <path d="M22 50 L28 30 L34 50Z" fill="#c09355" />
      <rect x="166" y="50" width="12" height="82" rx="2" fill="url(#gMosque)" />
      <path d="M166 50 L172 30 L178 50Z" fill="#c09355" />
      <rect x="46" y="78" width="108" height="54" fill="url(#gMosque)" />
      <path d="M58 80 C58 40 100 28 100 10 C100 28 142 40 142 80Z" fill="url(#gMosque)" />
      <path d="M100 2 v10" stroke="#c09355" strokeWidth="2" />
      <circle cx="100" cy="2" r="2.6" fill="#c09355" />
      <path d="M88 132 V108 C88 98 112 98 112 108 V132Z" fill="#f6f9ff" />
      <path d="M60 120 V104 C60 98 72 98 72 104 V120Z M128 120 V104 C128 98 140 98 140 104 V120Z" fill="#c8d8f2" />
      <path className="twinkle" d="M40 20 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill="#c09355" />
      <path className="twinkle t2" d="M158 14 l1.5 4 4 1.5 -4 1.5 -1.5 4 -1.5 -4 -4 -1.5 4 -1.5z" fill="#c09355" />
    </svg>
  );
}

function VenueIllustration() {
  return (
    <svg viewBox="0 0 200 140" className="ill-venue">
      <defs>
        <linearGradient id="gTent" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#d8e4f6" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="132" rx="92" ry="6" fill="#dbe7f7" />
      <path d="M20 60 Q60 30 100 22 Q140 30 180 60Z" fill="#1f2a6b" />
      <path d="M20 60 Q40 74 60 60 Q80 74 100 60 Q120 74 140 60 Q160 74 180 60" fill="none" stroke="#c09355" strokeWidth="2.5" />
      <rect x="26" y="60" width="148" height="72" fill="url(#gTent)" />
      <path d="M26 60 V132 M174 60 V132" stroke="#1f2a6b" strokeWidth="4" />
      <path d="M40 66 C60 100 50 120 46 132 M160 66 C140 100 150 120 154 132" fill="none" stroke="#3a52b4" strokeWidth="2" opacity=".5" />
      <rect x="70" y="96" width="60" height="22" rx="3" fill="#1f2a6b" />
      <path d="M74 96 C74 82 92 82 92 96 M108 96 C108 82 126 82 126 96" fill="#3a52b4" />
      <circle cx="100" cy="88" r="7" fill="#c09355" />
      <path d="M96 88 l3 3 5 -6" stroke="#fff" strokeWidth="1.6" fill="none" />
      <g className="lamps">
        {[[50, 74], [75, 78], [100, 74], [125, 78], [150, 74]].map(([cx, cy]) => (
          <circle key={cx} cx={cx} cy={cy} r="3" fill="#f3d9a6" />
        ))}
      </g>
    </svg>
  );
}

export function Events() {
  return (
    <section className="section events" id="events">
      <Flora at="tl" small seed={7} />
      <Flora at="br" small seed={9} />
      <header className="section__head">
        <p className="eyebrow reveal" data-anim="fade-up">Rangkaian Acara</p>
        <p className="lead reveal" data-anim="fade-up" data-delay="100">
          Dengan memohon Rahmat dan Ridho Allah SWT, kami bermaksud menyelenggarakan resepsi pernikahan kami yang Insya Allah akan
          diselenggarakan pada:
        </p>
      </header>

      <div className="events__grid">
        <article className="event reveal" data-anim="left">
          <div className="event__ill" aria-hidden="true"><MosqueIllustration /></div>
          {akad.done && <span className="badge">Sudah Terlaksana</span>}
          <h3 className="script event__title">Akad Nikah</h3>
          <div className="event__date"><span>{akad.day}</span><b>{akad.date}</b><span>{akad.monthYear}</span></div>
          <ul className="event__meta">
            <li><ClockIcon />{akad.time}</li>
            <li><PinIcon />{akad.place}</li>
          </ul>
          <p className="event__note">Alhamdulillah, akad nikah telah dilaksanakan dengan khidmat.</p>
        </article>

        <article className="event event--main reveal" data-anim="right">
          <div className="event__ill" aria-hidden="true"><VenueIllustration /></div>
          <span className="badge badge--gold">Insya Allah</span>
          <h3 className="script event__title">Resepsi</h3>
          <div className="event__date"><span>{resepsi.day}</span><b>{resepsi.date}</b><span>{resepsi.monthYear}</span></div>
          <ul className="event__meta">
            <li><ClockIcon />{resepsi.time}</li>
            <li><PinIcon />{resepsi.place}</li>
          </ul>
          <a className="btn btn--primary" href={mapsUrl} target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14" /></svg>
            Lihat Lokasi
          </a>
        </article>
      </div>

      <div className="map reveal" data-anim="fade-up">
        <MapEmbed src={mapsEmbedUrl} title="Peta lokasi resepsi" />
      </div>
    </section>
  );
}

/* --------------------------------- WISHES --------------------------------- */
export function WishesSection() {
  return (
    <section className="section wishes" id="wishes">
      <header className="section__head">
        <Lottie name="letter" />
        <p className="eyebrow reveal" data-anim="fade-up">Ucapan &amp; Doa</p>
        <h2 className="script section__title reveal" data-anim="fade-up" data-delay="100">Kirim Doa Restu</h2>
      </header>
      <Suspense fallback={null}>
        <Wishes />
      </Suspense>
    </section>
  );
}

/* --------------------------------- CLOSING -------------------------------- */
export function Closing() {
  return (
    <section className="section closing" id="closing">
      <Flora at="tl" seed={2} />
      <Flora at="br" seed={4} />
      <GoldLines at="tr" count={2} />
      <div className="closing__inner">
        <p className="lead reveal" data-anim="fade-up">
          Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa restu
          kepada kedua mempelai. Atas kehadiran dan doa restunya, kami ucapkan terima kasih.
        </p>
        <p className="script salam reveal" data-anim="fade-up" data-delay="150">Wassalamu&apos;alaikum Warahmatullahi Wabarakatuh</p>
        <p className="eyebrow reveal" data-anim="fade-up" data-delay="250">Kami yang Berbahagia</p>
        <div className="families reveal" data-anim="fade-up" data-delay="350">
          <p>Kel. {bride.father}<br />&amp; {bride.mother}</p>
          <p>Kel. {groom.father}<br />&amp; {groom.mother}</p>
        </div>
        <Lottie name="rings" className="lottie--rings-sm" />
        <h2 className="script closing__names reveal" data-anim="zoom" data-delay="450">{wedding.couple}</h2>
      </div>
      <footer className="footer">
        Dibuat dengan <span className="heart">♥</span> untuk {wedding.couple}
      </footer>
    </section>
  );
}
