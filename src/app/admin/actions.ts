"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { requireAdmin, signIn, signOut } from "@/lib/auth";
import {
  InputError,
  parseCategory,
  parseCourse,
  parseTest,
} from "@/lib/validate";

/** Error text for the form, or null. Successful saves redirect instead. */
export type ActionResult = string | null;

export async function login(
  _previous: ActionResult,
  form: FormData,
): Promise<ActionResult> {
  const error = await signIn(
    String(form.get("login") ?? ""),
    String(form.get("password") ?? ""),
  );
  if (error) return error;
  redirect("/admin/results");
}

export async function logout(): Promise<void> {
  await signOut();
  redirect("/admin/login");
}

function attempt(write: () => void): ActionResult {
  try {
    write();
  } catch (e) {
    if (e instanceof InputError) return e.message;
    const code = (e as { code?: string }).code;
    if (
      code === "SQLITE_CONSTRAINT_UNIQUE" ||
      code === "SQLITE_CONSTRAINT_PRIMARYKEY"
    )
      return "Такой адрес страницы уже занят. Укажите другой.";
    if (
      code === "SQLITE_CONSTRAINT_FOREIGNKEY" ||
      code === "SQLITE_CONSTRAINT_TRIGGER"
    )
      return "Направление не существует или к нему привязаны курсы.";
    throw e;
  }
  revalidatePath("/", "layout");
  return null;
}

function run(sql: string, ...args: unknown[]) {
  if (getDb().prepare(sql).run(...args).changes === 0)
    throw new InputError("Запись не найдена: возможно, её уже удалили.");
}

export async function saveCourse(
  id: string | null,
  input: unknown,
): Promise<ActionResult> {
  await requireAdmin();
  const error = attempt(() => {
    const { slug, category, position, ...data } = parseCourse(input);
    const values = [slug, category, position, JSON.stringify(data)];
    if (id === null)
      run(
        "INSERT INTO courses (slug, category_id, position, data) VALUES (?, ?, ?, ?)",
        ...values,
      );
    else
      run(
        "UPDATE courses SET slug = ?, category_id = ?, position = ?, data = ? WHERE id = ?",
        ...values,
        id,
      );
  });
  if (error) return error;
  redirect("/admin/courses");
}

export async function deleteCourse(id: string): Promise<ActionResult> {
  await requireAdmin();
  const error = attempt(() => run("DELETE FROM courses WHERE id = ?", id));
  if (error) return error;
  redirect("/admin/courses");
}

export async function saveCategory(
  id: string | null,
  input: unknown,
): Promise<ActionResult> {
  await requireAdmin();
  const error = attempt(() => {
    const { slug, position, ...data } = parseCategory(input);
    // The id is part of links and of courses, so it is fixed once created.
    if (id === null)
      run(
        "INSERT INTO categories (id, position, data) VALUES (?, ?, ?)",
        slug,
        position,
        JSON.stringify(data),
      );
    else
      run(
        "UPDATE categories SET position = ?, data = ? WHERE id = ?",
        position,
        JSON.stringify(data),
        id,
      );
  });
  if (error) return error;
  redirect("/admin/categories");
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  await requireAdmin();
  const error = attempt(() => run("DELETE FROM categories WHERE id = ?", id));
  if (error) return error;
  redirect("/admin/categories");
}

export async function saveTest(
  id: number | null,
  input: unknown,
): Promise<ActionResult> {
  await requireAdmin();
  const error = attempt(() => {
    const { slug, published, ...data } = parseTest(input);
    const values = [slug, published ? 1 : 0, JSON.stringify(data)];
    if (id === null)
      run(
        "INSERT INTO tests (slug, published, data) VALUES (?, ?, ?)",
        ...values,
      );
    else
      run(
        "UPDATE tests SET slug = ?, published = ?, data = ? WHERE id = ?",
        ...values,
        id,
      );
  });
  if (error) return error;
  redirect("/admin/tests");
}

export async function deleteTest(id: number): Promise<ActionResult> {
  await requireAdmin();
  const error = attempt(() => run("DELETE FROM tests WHERE id = ?", id));
  if (error) return error;
  redirect("/admin/tests");
}

export async function deleteAttempt(id: number): Promise<ActionResult> {
  await requireAdmin();
  const error = attempt(() => run("DELETE FROM attempts WHERE id = ?", id));
  if (error) return error;
  redirect("/admin/results");
}
