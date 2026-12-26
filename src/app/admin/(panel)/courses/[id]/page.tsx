import { notFound } from "next/navigation";
import { deleteCourse } from "@/app/admin/actions";
import CourseEditor from "@/components/admin/CourseEditor";
import { DeleteButton } from "@/components/admin/ui";
import { listCategories, listCourses } from "@/db/content";
import { requireAdmin } from "@/lib/auth";

export default async function CoursePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const categories = listCategories();
  const courses = listCourses();
  const item = courses.find((c) => c.id === id);
  if (id !== "new" && !item) notFound();

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-text-primary">
          {item ? item.title.ru : "Новый курс"}
        </h1>
        {item && (
          <DeleteButton
            action={deleteCourse.bind(null, item.id)}
            question="Удалить курс?"
          />
        )}
      </div>
      <CourseEditor
        id={item?.id ?? null}
        initial={
          item ?? {
            slug: "",
            category: categories[0]?.id ?? "",
            position: Math.max(0, ...courses.map((c) => c.position)) + 1,
            title: { ru: "", kz: "", en: "" },
            shortDescription: { ru: "", kz: "", en: "" },
            duration: "",
            format: "",
            certificate: true,
            program: { ru: [], kz: [], en: [] },
          }
        }
        categories={categories}
      />
    </>
  );
}
