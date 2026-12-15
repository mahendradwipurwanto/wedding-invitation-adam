# Undangan Pernikahan — Keke & Adam

An animated wedding invitation built with **Next.js 16** (App Router, TypeScript), for mobile and desktop.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (the page is fully static)
npm start
```

Deploys as-is to Vercel or any Node host.

## Personalise the guest name
Add `?to=` to the link: `https://your-domain/?to=Bapak%20Budi%20%26%20Keluarga`

## Database (PostgreSQL)

Wishes (Ucapan & Doa) and the `/letters` guest list are stored in PostgreSQL, in their own
`wedding` schema (`wedding.wishes`, `wedding.guests`, `wedding.letter_settings`), so they never
touch other tables in the same database.

1. Put the connection string in `.env.local` (and in your host's environment variables):
   ```
   DATABASE_URL=postgresql://user:password@host:port/database
   ```
2. Create the tables once (safe to re-run): `npm run db:setup`

API: `GET /api/wishes` lists the latest 100 wishes, `POST /api/wishes` adds one
(`{ name, attend: "Hadir" | "Belum Pasti" | "Tidak Hadir", message }`).

## Send invitations — `/letters`

A password-protected page for the couple to build personal links and send them on WhatsApp.

1. Set the password in `.env.local` (and in your host's environment variables when deployed):
   ```
   LETTERS_PASSWORD=your-secret
   ```
2. Open `/letters`, enter the password (the session lasts 7 days, in an httpOnly cookie).
3. Paste guests, one per line, with an optional WhatsApp number:
   `Bapak Budi, 081234567890` · `Ibu Sari - +62 857 1234 5678` · `Keluarga Pak RT`
4. Edit the message (`{nama}`, `{link}` placeholders) and set the final site address.
5. Per guest: copy link, copy message, preview, or open WhatsApp with the message pre-filled
   (to that number, or a contact picker when no number). "Kirim berikutnya" walks through the unsent list.

The guest list, message and site address are saved in the database, so they are the same on every device.
`/letters` needs a Node server (e.g. Vercel / `next start`), not a static export.

## Customise
| What | Where |
|---|---|
| Names, parents, dates, venue, map search | `src/lib/wedding.ts` (single source of truth) |
| Background song | `public/audio/ost-background.mp3` (path set in `wedding.music`), looped. If it fails to load, a built-in music-box melody plays. |
| Bride / groom photos | Add `public/images/bride.jpg` and `public/images/groom.jpg` (square). Without them, monogram initials show. |
| Colours | `:root` variables in `src/app/globals.css` |
| Fonts | `src/app/layout.tsx` (`next/font/google`) |

## Structure
```
src/app/layout.tsx           fonts, metadata, viewport
src/app/page.tsx             composes the page
src/components/
  InvitationShell.tsx        client: envelope state, music, reveals, parallax, controls
  Cover.tsx                  envelope cover
  Sections.tsx               Hero, Quote, Couple, Countdown, Events, Wishes, Closing
  Flora.tsx                  watercolor SVG florals + gold lines
  Lottie.tsx                 lottie-web player
  Countdown / Wishes / Petals / Dock / Portrait / MapEmbed / GuestName
src/lib/
  wedding.ts                 invitation data
  flora.ts                   seeded floral SVG generator
  lottie-data.ts             Lottie animations (rings, heart, scroll, letter)
  music.ts                   MP3 player with Web Audio fallback
```

## Notes
- Guest wishes are stored **only in each visitor's browser** (localStorage). To collect everyone's wishes, add a Route Handler (`src/app/api/wishes/route.ts`) backed by a database (Supabase, Vercel Postgres, Google Sheets…) and swap `read`/`save` in `src/components/Wishes.tsx`.
