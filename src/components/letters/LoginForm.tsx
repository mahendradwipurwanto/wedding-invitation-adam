"use client";

import { useActionState, useState } from "react";
import { login, type LoginState } from "@/app/letters/actions";

export function LoginForm({ configured }: { configured: boolean }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  const [show, setShow] = useState(false);

  return (
    <form action={action} className="card lt-login">
      <div className="lt-lock" aria-hidden="true">
        <svg viewBox="0 0 48 48">
          <rect x="10" y="21" width="28" height="20" rx="5" />
          <path className="lt-lock__shackle" d="M16 21v-6a8 8 0 0 1 16 0v6" />
          <circle cx="24" cy="31" r="2.6" />
        </svg>
      </div>
      <h2 className="lt-login__title">Halaman Khusus Mempelai</h2>
      <p className="lt-muted">Masukkan kata sandi untuk membuat &amp; mengirim tautan undangan.</p>

      {!configured && (
        <p className="lt-alert">
          Kata sandi belum diatur. Tambahkan <code>LETTERS_PASSWORD</code> di file <code>.env.local</code>, lalu mulai ulang server.
        </p>
      )}

      <label className="lt-field">
        <span>Kata Sandi</span>
        <span className="lt-pw">
          <input
            name="password"
            type={show ? "text" : "password"}
            required
            autoFocus
            autoComplete="current-password"
            disabled={!configured || pending}
          />
          <button type="button" className="lt-pw__toggle" onClick={() => setShow((s) => !s)} aria-label={show ? "Sembunyikan" : "Tampilkan"}>
            {show ? "Sembunyikan" : "Lihat"}
          </button>
        </span>
      </label>

      {state.error && (
        <p className="lt-error" role="alert" key={state.attempt}>
          {state.error}
        </p>
      )}

      <button className="btn btn--primary" type="submit" disabled={!configured || pending}>
        {pending ? "Memeriksa…" : "Masuk"}
      </button>
    </form>
  );
}
