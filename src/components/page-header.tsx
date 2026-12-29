import type { ReactNode } from "react";

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return <header className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
    <div>
      <h1 className="text-4xl leading-tight sm:text-[2.75rem]">{title}</h1>
      {description ? <p className="mt-2 max-w-2xl leading-7 text-[var(--ink-soft)]">{description}</p> : null}
    </div>
    {actions ? <div className="flex shrink-0 items-center gap-3">{actions}</div> : null}
  </header>;
}
