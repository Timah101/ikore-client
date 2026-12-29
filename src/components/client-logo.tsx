"use client";
/* eslint-disable @next/next/no-img-element -- client logo hosts are configured at runtime */
import { useState } from "react";
import { isSafeHttpUrl } from "@/lib/format";

const sizes = {
  small: { frame: "h-9 min-w-9 max-w-28 rounded-md p-1", initial: "size-9 rounded-md text-base" },
  large: { frame: "h-20 min-w-20 max-w-64 rounded-xl p-2 sm:h-24 sm:min-w-24", initial: "size-20 rounded-xl text-4xl sm:size-24" },
} as const;

export function ClientLogo({ name, url, size = "small" }: { name: string; url?: string | null; size?: keyof typeof sizes }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  if (url && isSafeHttpUrl(url) && failedUrl !== url) {
    return <span className={`inline-flex shrink-0 items-center justify-center overflow-hidden border border-[var(--line)] bg-white ${sizes[size].frame}`}><img src={url} referrerPolicy="no-referrer" alt={`${name} logo`} className="h-full w-auto max-w-full object-contain" onError={() => setFailedUrl(url)} /></span>;
  }
  return <span aria-hidden="true" className={`brand-type inline-flex shrink-0 items-center justify-center ${sizes[size].initial} bg-[var(--sage)] text-[var(--forest-deep)]`}>{name.trim().charAt(0).toUpperCase()}</span>;
}
