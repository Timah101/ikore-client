import type { ReactNode } from "react";

export function LoadingState({ label = "Loading" }: { label?: string }) {
  return <div role="status" className="space-y-3">
    <span className="sr-only">{label}</span>
    {[0, 1, 2].map((row) => <div key={row} aria-hidden="true" className="h-16 rounded-lg bg-[#efebe1]" />)}
  </div>;
}

export function EmptyState({ title, message, action }: { title: string; message: string; action?: ReactNode }) {
  return <div className="sheet p-6 sm:p-8">
    <h2 className="text-xl">{title}</h2>
    <p className="mt-1.5 max-w-lg leading-7 text-[var(--ink-soft)]">{message}</p>
    {action ? <div className="mt-5">{action}</div> : null}
  </div>;
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return <div className="notice notice-error flex flex-wrap items-center justify-between gap-3" role="alert">
    <span>{message}</span>
    {onRetry ? <button className="button button-secondary" onClick={onRetry}>Try again</button> : null}
  </div>;
}

export function SuccessMessage({ message }: { message?: string | null }) {
  return message ? <div className="notice" role="status">{message}</div> : null;
}
