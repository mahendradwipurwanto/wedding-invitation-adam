"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE, MAX_AGE, password, safeEqual, sessionToken } from "@/lib/letters-auth";

export type LoginState = { error?: string; attempt?: number };

export async function login(prev: LoginState, form: FormData): Promise<LoginState> {
  const pw = password();
  if (!pw) return { error: "LETTERS_PASSWORD belum diatur di server." };

  const input = String(form.get("password") ?? "");
  if (!safeEqual(sessionToken(input), sessionToken(pw))) {
    await new Promise((r) => setTimeout(r, 700)); // slow down guessing
    return { error: "Kata sandi salah. Coba lagi.", attempt: (prev.attempt ?? 0) + 1 };
  }

  (await cookies()).set(COOKIE, sessionToken(pw), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/letters",
    maxAge: MAX_AGE,
  });
  redirect("/letters");
}

export async function logout() {
  (await cookies()).delete({ name: COOKIE, path: "/letters" });
  redirect("/letters");
}
