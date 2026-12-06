import type { ReactNode } from 'react';

/** One left-aligned column: title, then text. Short steps sit in the middle; long text can scroll. */
export function CalmColumn({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex h-full min-h-0 flex-col overflow-y-auto">
      <div className="m-auto w-full max-w-xl px-6 py-10">
        <h2 className="t-title-xl text-[var(--text-main)]">{title}</h2>
        <div className="mt-8 space-y-4">{children}</div>
      </div>
    </div>
  );
}
