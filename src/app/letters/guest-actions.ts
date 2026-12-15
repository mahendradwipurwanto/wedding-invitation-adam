"use server";

import { db, type Guest } from "@/lib/db";
import { isAuthed } from "@/lib/letters-auth";
import { normalizePhone } from "@/lib/phone";

/** Every action re-checks the /letters session cookie — server actions are public endpoints. */
async function guard() {
  if (!(await isAuthed())) throw new Error("Sesi berakhir. Muat ulang halaman dan masuk lagi.");
}

const cleanName = (s: unknown) => String(s ?? "").trim().slice(0, 60);

export async function addGuests(items: { name: string; phone: string }[]): Promise<{ added: Guest[]; skipped: number }> {
  await guard();
  const rows = (Array.isArray(items) ? items : [])
    .slice(0, 1000)
    .map((i) => ({ name: cleanName(i?.name), phone: normalizePhone(String(i?.phone ?? "")) }))
    .filter((r) => r.name);
  if (!rows.length) return { added: [], skipped: 0 };

  const inserted = await db()<{ id: string; name: string; phone: string; sent: boolean }[]>`
    insert into wedding.guests ${db()(rows, "name", "phone")}
    on conflict (lower(name), phone) do nothing
    returning id, name, phone, sent`;
  return {
    added: inserted.map((r) => ({ ...r, id: String(r.id) })),
    skipped: rows.length - inserted.length,
  };
}

export async function updateGuest(id: string, patch: { name?: string; phone?: string; sent?: boolean }) {
  await guard();
  const gid = Number(id);
  if (!Number.isSafeInteger(gid)) return;
  if (patch.name !== undefined) {
    const name = cleanName(patch.name);
    if (name) await db()`update wedding.guests set name = ${name} where id = ${gid}`;
  }
  if (patch.phone !== undefined) {
    await db()`update wedding.guests set phone = ${normalizePhone(patch.phone)} where id = ${gid}`;
  }
  if (patch.sent !== undefined) {
    await db()`update wedding.guests set sent = ${!!patch.sent} where id = ${gid}`;
  }
}

export async function deleteGuest(id: string) {
  await guard();
  const gid = Number(id);
  if (Number.isSafeInteger(gid)) await db()`delete from wedding.guests where id = ${gid}`;
}

export async function clearGuests() {
  await guard();
  await db()`delete from wedding.guests`;
}

export async function saveLetterSetting(key: "template" | "base", value: string) {
  await guard();
  if (key !== "template" && key !== "base") return;
  const v = String(value ?? "").slice(0, key === "template" ? 4000 : 300);
  await db()`
    insert into wedding.letter_settings (key, value) values (${key}, ${v})
    on conflict (key) do update set value = excluded.value`;
}
