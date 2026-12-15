/**
 * All invitation content lives here — edit this file to change names,
 * dates or venue. Components read from it; nothing is hard-coded elsewhere.
 */
export const wedding = {
  couple: "Keke & Adam",
  monogram: "K&A",

  // "Posisi nama mempelai yang di atas: Wanita" → bride is listed first.
  bride: {
    name: "Yurike Shelina",
    nickname: "Keke",
    initial: "Y",
    childOrder: "Putri pertama",
    father: "Bapak Imam Zainuri",
    mother: "Ibu Mardiasih",
    photo: "/images/bride.jpg",
  },
  groom: {
    name: "Adam Hidayatullah",
    nickname: "Adam",
    initial: "A",
    childOrder: "Putra pertama",
    father: "Bapak Dwi Wahyu Wibowo",
    mother: "Ibu Dwi Mulyo Susmaryanti",
    photo: "/images/groom.jpg",
  },

  akad: {
    day: "Selasa",
    date: "08",
    monthYear: "April 2025",
    time: "Pukul 09.00 WIB",
    place: "KUA Kec. Turen",
    done: true,
  },
  resepsi: {
    day: "Selasa",
    date: "29",
    monthYear: "Desember 2026",
    time: "Pukul 10.00 WIB – Selesai",
    place: "Jl. Raya RT 40 / RW 12, Ds. Sawahan, Kec. Turen, Kab. Malang",
    start: "2026-12-29T10:00:00+07:00",
    end: "2026-12-29T14:00:00+07:00",
    // Exact pin of the venue (from https://maps.app.goo.gl/6aE9fKo1poBgSFjq9)
    mapLink: "https://maps.app.goo.gl/6aE9fKo1poBgSFjq9",
    mapCoords: "-8.2105549,112.657618",
  },

  coverDate: "Selasa · 29 · 12 · 2026",
  longDate: "Selasa, 29 Desember 2026",
  music: "/audio/ost-background.mp3",
} as const;

const gcalStamp = (iso: string) => new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g, "");

export const calendarUrl =
  "https://calendar.google.com/calendar/render?action=TEMPLATE" +
  "&text=" + encodeURIComponent(`Resepsi Pernikahan ${wedding.couple}`) +
  "&dates=" + gcalStamp(wedding.resepsi.start) + "/" + gcalStamp(wedding.resepsi.end) +
  "&details=" + encodeURIComponent("Merupakan suatu kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir.") +
  "&location=" + encodeURIComponent(wedding.resepsi.place);

/** "Lihat Lokasi" opens the shared pin in Google Maps (app on phones). */
export const mapsUrl = wedding.resepsi.mapLink;

export const mapsEmbedUrl =
  "https://maps.google.com/maps?q=" + encodeURIComponent(wedding.resepsi.mapCoords) + "&z=16&output=embed";
