import type { Metadata, Viewport } from "next";
import { Amiri, Cinzel, Cormorant_Garamond, Great_Vibes } from "next/font/google";
import "./globals.css";

const script = Great_Vibes({ variable: "--font-script", weight: "400", subsets: ["latin"] });
const caps = Cinzel({ variable: "--font-caps", weight: ["500", "600", "700"], subsets: ["latin"] });
const body = Cormorant_Garamond({
  variable: "--font-body",
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  subsets: ["latin"],
});
const arab = Amiri({ variable: "--font-arab", weight: ["400", "700"], subsets: ["arabic"] });

export const metadata: Metadata = {
  title: "Undangan Pernikahan · Keke & Adam",
  description: "Undangan Pernikahan Yurike Shelina & Adam Hidayatullah — Selasa, 29 Desember 2026, Turen, Kab. Malang.",
  openGraph: {
    title: "The Wedding of Keke & Adam",
    description: "Selasa, 29 Desember 2026 · Ds. Sawahan, Kec. Turen, Kab. Malang",
    type: "website",
    locale: "id_ID",
  },
};

export const viewport: Viewport = {
  themeColor: "#1f2a6b",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${script.variable} ${caps.variable} ${body.variable} ${arab.variable}`}>
      <body className="is-locked">{children}</body>
    </html>
  );
}
