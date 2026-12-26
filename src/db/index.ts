import "server-only";
import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { categories, courses } from "./seed/courses";
import { tests } from "./seed/tests";

// Content is stored as JSON documents; only fields that are queried or constrained get columns.
const SCHEMA = `
  CREATE TABLE categories (
    id TEXT PRIMARY KEY,
    position INTEGER NOT NULL,
    data TEXT NOT NULL
  );
  CREATE TABLE courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    position INTEGER NOT NULL,
    data TEXT NOT NULL
  );
  CREATE TABLE tests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    published INTEGER NOT NULL,
    data TEXT NOT NULL
  );
  -- test_data is a snapshot, so later edits to a test never change past results.
  CREATE TABLE attempts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    token TEXT NOT NULL UNIQUE,
    test_id INTEGER REFERENCES tests(id) ON DELETE SET NULL,
    test_title TEXT NOT NULL,
    test_data TEXT NOT NULL,
    name TEXT NOT NULL,
    station TEXT NOT NULL,
    started_at INTEGER NOT NULL,
    finished_at INTEGER,
    answers TEXT,
    correct INTEGER,
    total INTEGER NOT NULL
  );
  CREATE INDEX attempts_started ON attempts(started_at DESC);
  CREATE TABLE sessions (
    token_hash TEXT PRIMARY KEY,
    expires_at INTEGER NOT NULL
  );
`;

function open() {
  const file =
    process.env.DATABASE_PATH ??
    path.join(/*turbopackIgnore: true*/ process.cwd(), "data", "app.db");
  mkdirSync(path.dirname(file), { recursive: true });
  const db = new Database(file);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  // Immediate transaction: only one process can create and fill the database.
  db.transaction(() => {
    if (db.pragma("user_version", { simple: true }) !== 0) return;
    db.exec(SCHEMA);
    const addCategory = db.prepare(
      "INSERT INTO categories (id, position, data) VALUES (?, ?, ?)",
    );
    categories.forEach(({ id, ...data }, i) =>
      addCategory.run(id, i + 1, JSON.stringify(data)),
    );
    const addCourse = db.prepare(
      "INSERT INTO courses (slug, category_id, position, data) VALUES (?, ?, ?, ?)",
    );
    courses.forEach(({ slug, category, ...rest }, i) => {
      const data: Partial<typeof rest> = { ...rest };
      delete data.id;
      addCourse.run(slug, category, i + 1, JSON.stringify(data));
    });
    const addTest = db.prepare(
      "INSERT INTO tests (slug, published, data) VALUES (?, 1, ?)",
    );
    tests.forEach(({ slug, ...data }) =>
      addTest.run(slug, JSON.stringify(data)),
    );
    db.pragma("user_version = 1");
  }).immediate();

  return db;
}

// Kept on globalThis so hot reloads in development reuse one connection.
const store = globalThis as unknown as { appDb?: Database.Database };

export function getDb() {
  return (store.appDb ??= open());
}
