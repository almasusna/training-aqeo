import Link from "next/link";
import { buttonClass } from "@/components/admin/styles";
import { listCategories, listCourses } from "@/db/content";
import { requireAdmin } from "@/lib/auth";

export default async function CategoriesPage() {
  await requireAdmin();
  const categories = listCategories();
  const courses = listCourses();
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-text-primary">Направления</h1>
        <Link href="/admin/categories/new" className={buttonClass}>
          Добавить направление
        </Link>
      </div>
      <ul className="rounded-xl bg-surface-secondary border border-border divide-y divide-white/10">
        {categories.map((category) => (
          <li key={category.id}>
            <Link
              href={`/admin/categories/${category.id}`}
              className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 py-4 hover:bg-white/5"
            >
              <span className="text-text-primary font-medium">
                {category.title.ru}
              </span>
              <span className="text-text-secondary text-sm">
                Курсов:{" "}
                {courses.filter((c) => c.category === category.id).length}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
