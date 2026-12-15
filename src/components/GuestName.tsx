"use client";

import { useSearchParams } from "next/navigation";

/** Reads the guest from ?to=Nama (or ?kpd=). */
export function useGuest() {
  const params = useSearchParams();
  return (params.get("to") ?? params.get("kpd") ?? "").trim().slice(0, 60);
}

export function GuestName({ fallback = "Tamu Undangan" }: { fallback?: string }) {
  const guest = useGuest();
  return <>{guest || fallback}</>;
}
