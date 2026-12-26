import Link from "next/link";
import { buttonClass } from "@/components/admin/styles";
import { listCategories, listCourses } from "@/db/content";
import { requireAdmin } from "@/lib/auth";

export default async function CoursesPage() {
  await requireAdmin();
  const courses = listCourses();
  const names = new Map(listCategories().map((c) => [c.id, c.title.ru]));
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-text-primary">Курсы</h1>
        <Link href="/admin/courses/new" className={buttonClass}>
          Добавить курс
        </Link>
      </div>
      <ul className="rounded-xl bg-surface-secondary border border-border divide-y divide-white/10">
        {courses.map((course) => (
          <li key={course.id}>
            <Link
              href={`/admin/courses/${course.id}`}
              className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 py-4 hover:bg-white/5"
            >
              <span className="text-text-primary font-medium">
                {course.title.ru}
              </span>
              <span className="text-text-secondary text-sm">
                {names.get(course.category)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
