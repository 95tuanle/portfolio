const SIZES = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-3 py-1 text-sm',
};

export function TagList({
  label,
  tags,
  size = 'sm',
  className = '',
}: {
  label: string;
  tags: string[];
  size?: keyof typeof SIZES;
  className?: string;
}) {
  if (tags.length === 0) return null;

  return (
    <ul aria-label={label} className={`flex flex-wrap gap-1.5 ${className}`}>
      {[...new Set(tags)].map((tag) => (
        <li
          key={tag}
          className={`rounded-full bg-zinc-100 font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 ${SIZES[size]}`}
        >
          {tag}
        </li>
      ))}
    </ul>
  );
}
