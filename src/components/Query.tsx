/**
 * A psql-style prompt line, e.g. `gautam=# select * from projects;`, used as a quiet
 * section label. Everything is faint except the table name; the only color is the
 * optional blinking cursor.
 */
export function Query({
  sql,
  table,
  as: Tag = "h2",
  cursor = false,
}: {
  sql: string;
  /** Word in `sql` to emphasize (the table name). */
  table?: string;
  as?: "h1" | "h2";
  /** Blinking block cursor; use on one prompt per page at most. */
  cursor?: boolean;
}) {
  const parts = table ? sql.split(new RegExp(`\\b(${table})\\b`)) : [sql];

  return (
    <Tag className="font-mono text-[0.8rem] font-normal tracking-normal text-faint">
      <span className="select-none">gautam=# </span>
      {parts.map((part, i) =>
        part === table ? (
          <span key={i} className="text-foreground">
            {part}
          </span>
        ) : (
          part
        ),
      )}
      {cursor && (
        <span
          aria-hidden
          className="ml-1 inline-block h-[1.05em] w-[0.5em] translate-y-[0.18em] bg-accent motion-safe:animate-pulse"
        />
      )}
    </Tag>
  );
}

/** psql's footer line: `(5 rows)`. */
export function RowCount({ count }: { count: number }) {
  return (
    <p className="font-mono text-[0.8rem] text-faint">
      ({count} {count === 1 ? "row" : "rows"})
    </p>
  );
}
