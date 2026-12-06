const iconSources = import.meta.glob('../assets/icons/values/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const icons = new Map<string, string>();
for (const [path, markup] of Object.entries(iconSources)) {
  const name = path.split('/').pop()?.replace(/\.svg$/, '');
  if (name && typeof markup === 'string') icons.set(name, markup);
}

export function valueIconNames(): string[] {
  return [...icons.keys()].sort();
}

/** Gold comes from currentColor. The svg stroke stays currentColor. */
export function ValueIcon({ name }: { name?: string }) {
  if (!name) return null;
  const markup = icons.get(name);
  if (!markup) return null;
  return (
    <span
      className="inline-flex h-6 w-6 shrink-0 text-[var(--color-accent)] [&_svg]:h-full [&_svg]:w-full"
      data-testid={`value-icon-${name}`}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
}
