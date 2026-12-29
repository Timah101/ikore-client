export function Pagination({ page, totalPages, onChange }: { page: number; totalPages: number; onChange: (page: number) => void }) {
  if (totalPages <= 1) return null;
  return <nav aria-label="Pages" className="mt-6 flex items-center justify-between gap-4 text-sm text-[var(--ink-soft)]">
    <span>Page {page + 1} of {totalPages}</span>
    <div className="flex gap-2">
      <button className="button button-secondary" disabled={page === 0} onClick={() => onChange(page - 1)}>Previous</button>
      <button className="button button-secondary" disabled={page + 1 >= totalPages} onClick={() => onChange(page + 1)}>Next</button>
    </div>
  </nav>;
}
