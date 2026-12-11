/**
 * A psql-style prompt line, e.g. `gautam=# select * from projects;`, used as section
 * headers. SQL keywords render faint; table names and `*` in the accent color.
 */

const KEYWORDS = new Set([
  "select",
  "from",
  "where",
  "order",
  "by",
  "desc",
  "asc",
  "limit",
  "and",
]);

export function Query({
  sql,
  as: Tag = "h2",
  cursor = false,
}: {
  sql: string;
  as?: "h1" | "h2";
  /** Blinking block cursor; use on one prompt per page at most. */
  cursor?: boolean;
}) {
  const tokens = sql.split(/(\s+|,|;)/).filter(Boolean);

  return (
    <Tag className="font-mono text-sm font-normal tracking-normal">
      <span className="text-faint select-none">gautam=# </span>
      {tokens.map((token, i) => {
        if (KEYWORDS.has(token)) {
          return (
            <span key={i} className="text-faint">
              {token}
            </span>
          );
        }
        const prev = tokens.slice(0, i).reverse().find((t) => t.trim());
        if (token === "*" || prev === "from") {
          return (
            <span key={i} className="text-accent">
              {token}
            </span>
          );
        }
        return (
          <span key={i} className="text-foreground">
            {token}
          </span>
        );
      })}
      {cursor && (
        <span
          aria-hidden
          className="ml-1 inline-block h-[1.1em] w-[0.55em] translate-y-[0.2em] bg-accent motion-safe:animate-pulse"
        />
      )}
    </Tag>
  );
}

/** psql's footer line: `(5 rows)`. */
export function RowCount({ count }: { count: number }) {
  return (
    <p className="mt-3 font-mono text-xs text-faint">
      ({count} {count === 1 ? "row" : "rows"})
    </p>
  );
}
