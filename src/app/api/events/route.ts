import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export const runtime = 'nodejs';

function withEvents<T>(query: (db: DatabaseSync) => T): T {
  const directory = join(process.cwd(), '.checkin-data');
  mkdirSync(directory, { recursive: true });
  const db = new DatabaseSync(join(directory, 'events.sqlite'));
  try {
    db.exec(`PRAGMA busy_timeout = 5000;
      CREATE TABLE IF NOT EXISTS events (
        id INTEGER PRIMARY KEY,
        title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 100),
        paused INTEGER NOT NULL DEFAULT 0 CHECK(paused IN (0, 1)),
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )`);
    return query(db);
  } finally {
    db.close();
  }
}

function failure(message: string, status: number) {
  return Response.json({ message }, { status });
}

async function body(request: Request): Promise<Record<string, unknown>> {
  const value = await request.json().catch(() => null);
  return value && typeof value === 'object' ? value : {};
}

function titleFrom(value: unknown) {
  return typeof value === 'string' ? value.trim() : '';
}

export async function GET() {
  return Response.json(
    withEvents((db) =>
      db.prepare('SELECT id, title, paused, created_at FROM events ORDER BY id DESC').all()
    ),
    { headers: { 'Cache-Control': 'no-store' } }
  );
}

export async function POST(request: Request) {
  const title = titleFrom((await body(request)).title);
  if (!title || title.length > 100) return failure('请输入 1–100 字的主题名称', 400);

  const event = withEvents((db) =>
    db.prepare('INSERT INTO events (title) VALUES (?) RETURNING *').get(title)
  );
  return Response.json(event, { status: 201 });
}

export async function PATCH(request: Request) {
  const { id, title: rawTitle, paused } = await body(request);
  if (typeof id !== 'number' || !Number.isSafeInteger(id) || id < 1) {
    return failure('主题编号无效', 400);
  }

  const title = titleFrom(rawTitle);
  if (rawTitle !== undefined && (!title || title.length > 100)) {
    return failure('请输入 1–100 字的主题名称', 400);
  }
  if (paused !== undefined && typeof paused !== 'boolean') {
    return failure('签到状态无效', 400);
  }
  if (rawTitle === undefined && paused === undefined) return failure('没有要更新的内容', 400);

  const event = withEvents((db) =>
    db
      .prepare(`UPDATE events SET title = COALESCE(?, title), paused = COALESCE(?, paused)
      WHERE id = ? RETURNING *`)
      .get(rawTitle === undefined ? null : title, paused === undefined ? null : Number(paused), id)
  );
  return event ? Response.json(event) : failure('签到主题不存在', 404);
}
