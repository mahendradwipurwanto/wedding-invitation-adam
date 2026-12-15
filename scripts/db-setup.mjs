// Creates the wedding tables in their own schema ("wedding"), so they never
// touch other tables in the same database. Safe to run more than once.
//   npm run db:setup
import postgres from "postgres";
import { readFileSync } from "node:fs";

let url = process.env.DATABASE_URL;
if (!url) {
  try {
    url = readFileSync(".env.local", "utf8").match(/^DATABASE_URL=(.+)$/m)?.[1]?.trim();
  } catch {}
}
if (!url) {
  console.error("DATABASE_URL is not set (env or .env.local).");
  process.exit(1);
}

const sql = postgres(url, { prepare: false, ssl: "require", max: 1 });

await sql.begin(async (tx) => {
  await tx`create schema if not exists wedding`;

  await tx`
    create table if not exists wedding.wishes (
      id         bigserial primary key,
      name       text not null check (char_length(name) between 1 and 50),
      attend     text not null check (attend in ('Hadir', 'Belum Pasti', 'Tidak Hadir')),
      message    text not null check (char_length(message) between 1 and 400),
      created_at timestamptz not null default now()
    )`;
  await tx`create index if not exists wishes_created_at_idx on wedding.wishes (created_at desc)`;

  await tx`
    create table if not exists wedding.guests (
      id         bigserial primary key,
      name       text not null check (char_length(name) between 1 and 60),
      phone      text not null default '' check (phone ~ '^[0-9]{0,15}$'),
      sent       boolean not null default false,
      created_at timestamptz not null default now()
    )`;
  await tx`create unique index if not exists guests_name_phone_key on wedding.guests (lower(name), phone)`;

  await tx`
    create table if not exists wedding.letter_settings (
      key   text primary key,
      value text not null
    )`;
});

const tables = await sql`
  select table_name from information_schema.tables where table_schema = 'wedding' order by 1`;
console.log("wedding schema ready:", tables.map((t) => t.table_name).join(", "));
await sql.end();
