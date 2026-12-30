/**
 * A deliberately tiny SQL engine for the homepage console. It understands
 *
 *   select <*|col, col> [from <table>] [where <col> (=|like|ilike) '<value>']
 *     [order by <col> [asc|desc]] [limit <n>]
 *
 * '<value>' takes SQL's '' for an apostrophe ('Ballon d''Or'), and also a lone one
 * ('Ballon d'Or'), since there's only ever one string in a query.
 *
 * plus a few psql meta-commands (\?, \dt, \q, clear) and some easter eggs. Anything
 * that writes gets psql's real read-only error. Tables are plain data passed in from
 * the page, so the engine has no idea what's in them.
 */

export type Cell = {
  text: string;
  href?: string;
  /**
   * Several links in one cell (e.g. a project's Code / Write-up). Each one opens a URL
   * (`href`), runs a query in the console (`sql`), or, with neither, is plain text.
   */
  links?: { label: string; href?: string; sql?: string }[];
  /** Show `links` as a comma-separated list (e.g. stack.used_in) instead of spaced apart. */
  list?: boolean;
};

export type Column = {
  name: string;
  /** key: the row's identifier (clickable when the table has drill-down); text: wraps, sans; mono: short values. */
  kind: "key" | "text" | "mono";
  /** Short value worth drawing the eye to (a project's headline metric): shown as a badge. */
  highlight?: boolean;
};

export type Table = {
  columns: Column[];
  rows: Record<string, Cell>[];
  /** Clicking a key cell runs `select * from <table> where <key> = '<value>'`. */
  drillKey?: string;
  /** Left out of \? (but listed by \dt). */
  hidden?: boolean;
  description: string;
};

export type Tables = Record<string, Table>;

export type Result =
  | {
      kind: "rows";
      table: string;
      columns: Column[];
      rows: Record<string, Cell>[];
      /** psql \x-style one-record-per-block output. */
      expanded: boolean;
      drillKey?: string;
    }
  | { kind: "error"; message: string; hint?: string }
  | { kind: "help"; tables: { name: string; description: string }[] }
  | { kind: "list"; tables: { name: string; description: string; rows: number }[] }
  | { kind: "text"; lines: string[] }
  | { kind: "clear" };

const WRITE_VERBS = /^(drop|delete|truncate|update|insert|alter|create|grant|revoke)\b/i;

const SELECT =
  /^select\s+(.+?)(?:\s+from\s+([a-z_][\w.]*))?(?:\s+where\s+([a-z_]\w*)\s+(=|like|ilike)\s+'(.*)')?(?:\s+order\s+by\s+([a-z_]\w*)(?:\s+(asc|desc))?)?(?:\s+limit\s+(\d+))?$/i;

/** A value for a query: quotes doubled the way SQL writes them. */
export function sqlString(value: string): string {
  return `'${value.replace(/'/g, "''")}'`;
}

function likeToRegExp(pattern: string): RegExp {
  const escaped = pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/%/g, ".*").replace(/_/g, ".");
  return new RegExp(`^${escaped}$`, "i");
}

export function execute(input: string, tables: Tables): Result | null {
  const sql = input.trim().replace(/;+\s*$/, "").trim();
  if (!sql) return null;
  const lower = sql.toLowerCase();

  if (["\\?", "\\h", "help", "?"].includes(lower)) {
    return {
      kind: "help",
      tables: Object.entries(tables)
        .filter(([, t]) => !t.hidden)
        .map(([name, t]) => ({ name, description: t.description })),
    };
  }
  if (lower === "\\dt") {
    return {
      kind: "list",
      tables: Object.entries(tables).map(([name, t]) => ({ name, description: t.description, rows: t.rows.length })),
    };
  }
  if (lower === "clear" || lower === "\\! clear") return { kind: "clear" };
  if (["\\q", "exit", "quit"].includes(lower)) {
    return { kind: "text", lines: ["You can't quit a website. But you can email me: select * from contact;"] };
  }

  const write = sql.match(WRITE_VERBS);
  if (write) {
    const verb = write[1].toUpperCase();
    return {
      kind: "error",
      message: `cannot execute ${verb === "DROP" || verb === "CREATE" || verb === "ALTER" ? `${verb} TABLE` : verb} in a read-only transaction`,
      hint: "This console is read-only, the same guardrail semantic-warehouse-mcp gives AI agents.",
    };
  }

  if (/\bsalary\b/i.test(sql)) {
    return {
      kind: "error",
      message: "permission denied for table salary",
      hint: "Happy to talk about it: select * from contact;",
    };
  }

  const m = sql.match(SELECT);
  if (!m) {
    const near = sql.split(/\s+/)[sql.toLowerCase().startsWith("select") ? 1 : 0] ?? sql;
    return {
      kind: "error",
      message: `syntax error at or near "${near}"`,
      hint: "Queries look like: select * from projects;  (\\? for help)",
    };
  }

  const [, selectList, fromRaw, whereCol, op, rawValue, orderCol, orderDir, limitRaw] = m;
  const whereValue = rawValue?.replace(/''/g, "'");

  // the from / where didn't parse, so the whole query landed in the select list
  if (!fromRaw && /\bfrom\b/i.test(selectList)) {
    const near = (selectList.match(/\bwhere\b.*/i) ?? selectList.match(/\bfrom\b.*/i))?.[0].split(/\s+/).slice(0, 2).join(" ") ?? selectList;
    return {
      kind: "error",
      message: `syntax error at or near "${near}"`,
      hint: "Filters look like: select * from projects where name = 'receipt-bench';",
    };
  }

  // select without from: literals only.
  if (!fromRaw) {
    const literal = selectList.trim();
    if (/^-?\d+(\.\d+)?$/.test(literal)) {
      return {
        kind: "rows",
        table: "",
        columns: [{ name: "?column?", kind: "mono" }],
        rows: [{ "?column?": { text: literal } }],
        expanded: false,
      };
    }
    return { kind: "error", message: `column "${literal}" does not exist`, hint: "Add a table: select * from projects;" };
  }

  const tableName = fromRaw.toLowerCase().replace(/^public\./, "");
  const table = tables[tableName];
  if (!table) {
    return {
      kind: "error",
      message: `relation "${fromRaw}" does not exist`,
      hint: "\\dt lists every table.",
    };
  }

  const columnNames = table.columns.map((c) => c.name);
  const checkColumn = (name: string): Result | null =>
    columnNames.includes(name.toLowerCase())
      ? null
      : { kind: "error", message: `column "${name}" does not exist`, hint: `${tableName} has: ${columnNames.join(", ")}` };

  let columns: Column[];
  const star = selectList.trim() === "*";
  if (star) {
    columns = table.columns;
  } else {
    const names = selectList.split(",").map((s) => s.trim().toLowerCase());
    for (const name of names) {
      const err = checkColumn(name);
      if (err) return err;
    }
    columns = names.map((name) => table.columns.find((c) => c.name === name)!);
  }

  let rows = table.rows;
  if (whereCol) {
    const err = checkColumn(whereCol);
    if (err) return err;
    const col = whereCol.toLowerCase();
    const matcher =
      op.toLowerCase() === "="
        ? (v: string) => v.toLowerCase() === whereValue.toLowerCase()
        : (v: string) => likeToRegExp(whereValue).test(v);
    rows = rows.filter((r) => matcher(r[col]?.text ?? ""));
  }
  if (orderCol) {
    const err = checkColumn(orderCol);
    if (err) return err;
    const col = orderCol.toLowerCase();
    const dir = orderDir?.toLowerCase() === "desc" ? -1 : 1;
    rows = [...rows].sort((a, b) => dir * (a[col]?.text ?? "").localeCompare(b[col]?.text ?? "", undefined, { numeric: true }));
  }
  if (limitRaw) rows = rows.slice(0, Number(limitRaw));

  return {
    kind: "rows",
    table: tableName,
    columns,
    rows,
    // A single wide record, or every column of a wide table, reads better one field per line.
    expanded: (Boolean(whereCol) && rows.length === 1 && columns.length > 2) || columns.length > 4,
    drillKey: table.drillKey,
  };
}
