import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { Pool } from 'pg';

export interface DbRow {
  [key: string]: unknown;
}

export interface DatabaseAdapter {
  driver: 'sqlite' | 'postgres';
  query<T = DbRow>(sql: string, params?: unknown[]): Promise<T[]>;
  get<T = DbRow>(sql: string, params?: unknown[]): Promise<T | undefined>;
  run(sql: string, params?: unknown[]): Promise<void>;
  initSchema(): Promise<void>;
}

function toPgPlaceholders(sql: string): string {
  let index = 0;
  return sql.replace(/\?/g, () => `$${++index}`);
}

class SqliteAdapter implements DatabaseAdapter {
  driver: 'sqlite' = 'sqlite';
  private db: Database.Database;

  constructor(dbFilePath: string) {
    const dir = path.dirname(dbFilePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    this.db = new Database(dbFilePath);
    this.db.pragma('journal_mode = WAL');
    this.db.pragma('foreign_keys = ON');
  }

  async query<T = DbRow>(sql: string, params: unknown[] = []): Promise<T[]> {
    const stmt = this.db.prepare(sql);
    return stmt.all(...params) as T[];
  }

  async get<T = DbRow>(sql: string, params: unknown[] = []): Promise<T | undefined> {
    const stmt = this.db.prepare(sql);
    return stmt.get(...params) as T | undefined;
  }

  async run(sql: string, params: unknown[] = []): Promise<void> {
    const stmt = this.db.prepare(sql);
    stmt.run(...params);
  }

  async initSchema(): Promise<void> {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS site_settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS mindmap_nodes (
        id TEXT PRIMARY KEY,
        parent_id TEXT,
        title TEXT NOT NULL,
        short_label TEXT NOT NULL DEFAULT '',
        content TEXT NOT NULL,
        year_badge TEXT NOT NULL DEFAULT '',
        image_url TEXT NOT NULL DEFAULT '',
        animation TEXT NOT NULL DEFAULT 'cinematic',
        color TEXT NOT NULL DEFAULT '#B91C1C',
        sort_order INTEGER NOT NULL DEFAULT 0,
        position_hint TEXT NOT NULL DEFAULT 'auto',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS images (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        url TEXT NOT NULL,
        alt_text TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'history',
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS backgrounds (
        id TEXT PRIMARY KEY,
        target TEXT NOT NULL UNIQUE,
        label TEXT NOT NULL,
        image_url TEXT NOT NULL,
        overlay_opacity REAL NOT NULL DEFAULT 0.72,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS animations (
        id TEXT PRIMARY KEY,
        target TEXT NOT NULL UNIQUE,
        label TEXT NOT NULL,
        preset TEXT NOT NULL DEFAULT 'cinematic',
        duration_ms INTEGER NOT NULL DEFAULT 500,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        role TEXT NOT NULL,
        last_login_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS uploaded_assets (
        id TEXT PRIMARY KEY,
        mime_type TEXT NOT NULL,
        data BLOB NOT NULL,
        created_at TEXT NOT NULL
      );
    `);
  }
}

class PostgresAdapter implements DatabaseAdapter {
  driver: 'postgres' = 'postgres';
  private pool: Pool;

  constructor(connectionString: string) {
    this.pool = new Pool({
      connectionString,
      ssl: connectionString.includes('localhost') || connectionString.includes('127.0.0.1')
        ? false
        : { rejectUnauthorized: false },
    });
  }

  async query<T = DbRow>(sql: string, params: unknown[] = []): Promise<T[]> {
    const res = await this.pool.query(toPgPlaceholders(sql), params);
    return res.rows as T[];
  }

  async get<T = DbRow>(sql: string, params: unknown[] = []): Promise<T | undefined> {
    const res = await this.pool.query(toPgPlaceholders(sql), params);
    return (res.rows[0] as T) ?? undefined;
  }

  async run(sql: string, params: unknown[] = []): Promise<void> {
    await this.pool.query(toPgPlaceholders(sql), params);
  }

  async initSchema(): Promise<void> {
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS site_settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS mindmap_nodes (
        id TEXT PRIMARY KEY,
        parent_id TEXT,
        title TEXT NOT NULL,
        short_label TEXT NOT NULL DEFAULT '',
        content TEXT NOT NULL,
        year_badge TEXT NOT NULL DEFAULT '',
        image_url TEXT NOT NULL DEFAULT '',
        animation TEXT NOT NULL DEFAULT 'cinematic',
        color TEXT NOT NULL DEFAULT '#B91C1C',
        sort_order INTEGER NOT NULL DEFAULT 0,
        position_hint TEXT NOT NULL DEFAULT 'auto',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS images (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        url TEXT NOT NULL,
        alt_text TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'history',
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS backgrounds (
        id TEXT PRIMARY KEY,
        target TEXT NOT NULL UNIQUE,
        label TEXT NOT NULL,
        image_url TEXT NOT NULL,
        overlay_opacity REAL NOT NULL DEFAULT 0.72,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS animations (
        id TEXT PRIMARY KEY,
        target TEXT NOT NULL UNIQUE,
        label TEXT NOT NULL,
        preset TEXT NOT NULL DEFAULT 'cinematic',
        duration_ms INTEGER NOT NULL DEFAULT 500,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        role TEXT NOT NULL,
        last_login_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS uploaded_assets (
        id TEXT PRIMARY KEY,
        mime_type TEXT NOT NULL,
        data BYTEA NOT NULL,
        created_at TEXT NOT NULL
      );
    `);
  }
}

let dbInstance: DatabaseAdapter | null = null;

export async function getDb(): Promise<DatabaseAdapter> {
  if (dbInstance) {
    return dbInstance;
  }
  const pgUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (pgUrl && pgUrl.trim().length > 0) {
    dbInstance = new PostgresAdapter(pgUrl.trim());
  } else {
    const sqlitePath = process.env.SQLITE_DB_PATH
      ? path.resolve(process.env.SQLITE_DB_PATH)
      : path.resolve(process.cwd(), 'data', 'lichsu.db');
    dbInstance = new SqliteAdapter(sqlitePath);
  }
  await dbInstance.initSchema();
  return dbInstance;
}
