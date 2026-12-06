import type { ReactNode } from 'react';

/** Shared card shape: rounded, compact, serif title, one line. Colour stays on the tokens. */
export const quietCardClass =
  'flex min-h-11 w-full items-start justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-5 py-4 text-left';

export function QuietCardTitle({ title, line }: { title: string; line: string }) {
  return (
    <span className="min-w-0 flex-1">
      <span className="t-title block text-[var(--text-main)]">{title}</span>
      <span className="t-meta mt-1 block truncate">{line}</span>
    </span>
  );
}

export function QuietCard({
  title,
  line,
  onClick,
  trailing,
}: {
  title: string;
  line: string;
  onClick: () => void;
  trailing?: ReactNode;
}) {
  return (
    <button type="button" onClick={onClick} className={quietCardClass}>
      <QuietCardTitle title={title} line={line} />
      {trailing}
    </button>
  );
}
