import "server-only";
import { randomBytes } from "node:crypto";
import { Test, TestAnswers, TestOutcome } from "@/types";
import { getDb } from "./index";
import { TestRecord } from "./content";

interface AttemptRow {
  id: number;
  test_data: string;
  name: string;
  station: string;
  started_at: number;
  finished_at: number | null;
  answers: string | null;
  correct: number | null;
  total: number;
}

export interface AttemptSummary {
  id: number;
  test_title: string;
  name: string;
  station: string;
  started_at: number;
  finished_at: number | null;
  correct: number | null;
  total: number;
}

export function createAttempt(
  { id, slug, title, organization, durationMinutes, chapters }: TestRecord,
  name: string,
  station: string,
): string {
  const test: Test = { slug, title, organization, durationMinutes, chapters };
  const token = randomBytes(24).toString("base64url");
  const total = test.chapters.reduce((n, c) => n + c.questions.length, 0);
  getDb()
    .prepare(
      `INSERT INTO attempts
         (token, test_id, test_title, test_data, name, station, started_at, total)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      token,
      id,
      test.title,
      JSON.stringify(test),
      name,
      station,
      Date.now(),
      total,
    );
  return token;
}

/** Keeps only valid option indexes, in the exact shape of the test. */
function cleanAnswers(test: Test, input: unknown): TestAnswers {
  const chapters = Array.isArray(input) ? input : [];
  return test.chapters.map((c, ci) =>
    c.questions.map((q, qi) => {
      const v = Array.isArray(chapters[ci]) ? chapters[ci][qi] : null;
      return Number.isInteger(v) && v >= 0 && v < q.options.length ? v : null;
    }),
  );
}

const toOutcome = (r: AttemptRow): TestOutcome | null =>
  r.finished_at === null
    ? null
    : {
        test: JSON.parse(r.test_data),
        name: r.name,
        station: r.station,
        answers: JSON.parse(r.answers!),
        startedAt: r.started_at,
        finishedAt: r.finished_at,
        correct: r.correct!,
        total: r.total,
      };

/** Grades an attempt once; repeated calls return the stored outcome. */
export function finishAttempt(
  token: string,
  input: unknown,
): TestOutcome | null {
  const db = getDb();
  const find = db.prepare<[string], AttemptRow>(
    "SELECT * FROM attempts WHERE token = ?",
  );
  const row = find.get(token);
  if (!row) return null;
  if (row.finished_at === null) {
    const test: Test = JSON.parse(row.test_data);
    const answers = cleanAnswers(test, input);
    const correct = test.chapters.reduce(
      (n, c, ci) =>
        n + c.questions.filter((q, qi) => answers[ci][qi] === q.correct).length,
      0,
    );
    db.prepare(
      `UPDATE attempts SET finished_at = ?, answers = ?, correct = ?
       WHERE id = ? AND finished_at IS NULL`,
    ).run(Date.now(), JSON.stringify(answers), correct, row.id);
  }
  return toOutcome(find.get(token)!);
}

export const PAGE_SIZE = 50;

export function listAttempts(testId: number | null, page: number) {
  const db = getDb();
  const where = testId === null ? "" : "WHERE test_id = ?";
  const args = testId === null ? [] : [testId];
  const count = db
    .prepare<number[], number>(`SELECT count(*) FROM attempts ${where}`)
    .pluck()
    .get(...args)!;
  const items = db
    .prepare<number[], AttemptSummary>(
      `SELECT id, test_title, name, station, started_at, finished_at, correct, total
       FROM attempts ${where} ORDER BY started_at DESC, id DESC LIMIT ? OFFSET ?`,
    )
    .all(...args, PAGE_SIZE, (page - 1) * PAGE_SIZE);
  return { items, count };
}

export function getAttempt(id: number) {
  const row = getDb()
    .prepare<[number], AttemptRow>("SELECT * FROM attempts WHERE id = ?")
    .get(id);
  return row
    ? { name: row.name, station: row.station, outcome: toOutcome(row) }
    : null;
}
