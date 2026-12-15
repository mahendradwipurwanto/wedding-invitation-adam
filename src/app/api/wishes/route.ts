import { connection } from "next/server";
import { ATTEND_VALUES, insertWish, listWishes } from "@/lib/db";

/** Public guest-book: GET lists the latest wishes, POST adds one. */
export async function GET() {
  await connection(); // always read fresh from the database
  try {
    return Response.json({ wishes: await listWishes() }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("[wishes] list failed", e);
    return Response.json({ error: "Gagal memuat ucapan." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Data tidak valid." }, { status: 400 });
  }
  const b = (body ?? {}) as Record<string, unknown>;
  const name = String(b.name ?? "").trim().slice(0, 50);
  const message = String(b.message ?? "").trim().slice(0, 400);
  const attend = String(b.attend ?? "");

  if (!name || !message) return Response.json({ error: "Nama dan ucapan wajib diisi." }, { status: 400 });
  if (!(ATTEND_VALUES as readonly string[]).includes(attend))
    return Response.json({ error: "Pilihan kehadiran tidak valid." }, { status: 400 });

  try {
    const wish = await insertWish({ name, attend, message });
    return Response.json({ wish, duplicate: !wish }, { status: wish ? 201 : 200 });
  } catch (e) {
    console.error("[wishes] insert failed", e);
    return Response.json({ error: "Gagal mengirim ucapan. Coba lagi." }, { status: 500 });
  }
}
