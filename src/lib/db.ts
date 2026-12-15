import "server-only";
import postgres from "postgres";

/**
 * Shared PostgreSQL client (DATABASE_URL). All wedding tables live in the
 * "wedding" schema — see scripts/db-setup.mjs.
 * prepare:false because the server sits behind a transaction-pooling PgBouncer.
 */
const globalForDb = globalThis as unknown as { weddingSql?: postgres.Sql };

export function db() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  globalForDb.weddingSql ??= postgres(process.env.DATABASE_URL, {
    prepare: false,
    ssl: "require",
    max: 5,
    idle_timeout: 20,
    connect_timeout: 10,
  });
  return globalForDb.weddingSql;
}

/* ---------------- wishes ---------------- */
export const ATTEND_VALUES = ["Hadir", "Belum Pasti", "Tidak Hadir"] as const;
export type Wish = { id: number; name: string; attend: string; message: string; createdAt: string };

export async function listWishes(limit = 100): Promise<Wish[]> {
  const rows = await db()<{ id: string; name: string; attend: string; message: string; created_at: Date }[]>`
    select id, name, attend, message, created_at from wedding.wishes order by created_at desc limit ${limit}`;
  return rows.map((r) => ({ id: Number(r.id), name: r.name, attend: r.attend, message: r.message, createdAt: r.created_at.toISOString() }));
}

export async function insertWish(w: { name: string; attend: string; message: string }): Promise<Wish | null> {
  // ignore an identical wish from the same name within 2 minutes (double submits)
  const [row] = await db()<{ id: string; created_at: Date }[]>`
    insert into wedding.wishes (name, attend, message)
    select ${w.name}, ${w.attend}, ${w.message}
    where not exists (
      select 1 from wedding.wishes
      where name = ${w.name} and message = ${w.message} and created_at > now() - interval '2 minutes'
    )
    returning id, created_at`;
  return row ? { id: Number(row.id), ...w, createdAt: row.created_at.toISOString() } : null;
}

/* ---------------- /letters guests ---------------- */
export type Guest = { id: string; name: string; phone: string; sent: boolean };

export async function listGuests(): Promise<Guest[]> {
  const rows = await db()<{ id: string; name: string; phone: string; sent: boolean }[]>`
    select id, name, phone, sent from wedding.guests order by id`;
  return rows.map((r) => ({ ...r, id: String(r.id) }));
}

export async function getLetterSettings(): Promise<Record<string, string>> {
  const rows = await db()<{ key: string; value: string }[]>`select key, value from wedding.letter_settings`;
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}
