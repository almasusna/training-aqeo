import "server-only";
import { connection } from "next/server";
import { CategoryInfo, Course, Locale, PublicTest, Test } from "@/types";
import { getDb } from "./index";

export type CategoryRecord = CategoryInfo & { position: number };
export type CourseRecord = Course & { position: number };
export type TestRecord = Test & { id: number; published: boolean };

type CategoryRow = { id: string; position: number; data: string };
type CourseRow = {
  id: number;
  slug: string;
  category_id: string;
  position: number;
  data: string;
};
type TestRow = { id: number; slug: string; published: number; data: string };

const toCategory = (r: CategoryRow): CategoryRecord => ({
  ...JSON.parse(r.data),
  id: r.id,
  position: r.position,
});
const toCourse = (r: CourseRow): CourseRecord => ({
  ...JSON.parse(r.data),
  id: String(r.id),
  slug: r.slug,
  category: r.category_id,
  position: r.position,
});
const toTest = (r: TestRow): TestRecord => ({
  ...JSON.parse(r.data),
  id: r.id,
  slug: r.slug,
  published: r.published === 1,
});

/** Untranslated text falls back to Russian, the only required language. */
function withFallback<T extends string | string[]>(
  value: Record<Locale, T>,
): Record<Locale, T> {
  return {
    ru: value.ru,
    kz: value.kz?.length ? value.kz : value.ru,
    en: value.en?.length ? value.en : value.ru,
  };
}

const publicCourse = (c: CourseRecord): Course => ({
  ...c,
  title: withFallback(c.title),
  shortDescription: withFallback(c.shortDescription),
  program: withFallback(c.program),
});

export function toPublicTest(test: Test): PublicTest {
  return {
    slug: test.slug,
    title: test.title,
    organization: test.organization,
    durationMinutes: test.durationMinutes,
    chapters: test.chapters.map((c) => ({
      title: c.title,
      questions: c.questions.map(({ text, options }) => ({ text, options })),
    })),
  };
}

// ---------- Records as stored (admin) ----------

export function listCategories(): CategoryRecord[] {
  return getDb()
    .prepare<[], CategoryRow>("SELECT * FROM categories ORDER BY position, id")
    .all()
    .map(toCategory);
}

export function listCourses(): CourseRecord[] {
  return getDb()
    .prepare<[], CourseRow>("SELECT * FROM courses ORDER BY position, id")
    .all()
    .map(toCourse);
}

export function listTests(): TestRecord[] {
  return getDb()
    .prepare<[], TestRow>("SELECT * FROM tests ORDER BY id")
    .all()
    .map(toTest);
}

export function findPublishedTest(slug: string): TestRecord | undefined {
  const row = getDb()
    .prepare<
      [string],
      TestRow
    >("SELECT * FROM tests WHERE slug = ? AND published = 1")
    .get(slug);
  return row && toTest(row);
}

// ---------- Public site: read on every request so edits appear at once ----------

export async function getCategories(): Promise<CategoryInfo[]> {
  await connection();
  return listCategories().map((c) => ({
    ...c,
    title: withFallback(c.title),
    description: withFallback(c.description),
  }));
}

export async function getCourses(): Promise<Course[]> {
  await connection();
  return listCourses().map(publicCourse);
}

export async function getCourse(slug: string): Promise<Course | undefined> {
  await connection();
  const row = getDb()
    .prepare<[string], CourseRow>("SELECT * FROM courses WHERE slug = ?")
    .get(slug);
  return row && publicCourse(toCourse(row));
}

export async function getPublicTests(): Promise<PublicTest[]> {
  await connection();
  return listTests()
    .filter((t) => t.published)
    .map(toPublicTest);
}

export async function getPublicTest(
  slug: string,
): Promise<PublicTest | undefined> {
  await connection();
  const test = findPublishedTest(slug);
  return test && toPublicTest(test);
}
