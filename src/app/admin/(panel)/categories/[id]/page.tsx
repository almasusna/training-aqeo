import { notFound } from "next/navigation";
import { deleteCategory } from "@/app/admin/actions";
import CategoryEditor from "@/components/admin/CategoryEditor";
import { DeleteButton } from "@/components/admin/ui";
import { listCategories } from "@/db/content";
import { requireAdmin } from "@/lib/auth";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const categories = listCategories();
  const item = categories.find((c) => c.id === id);
  if (id !== "new" && !item) notFound();

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-text-primary">
          {item ? item.title.ru : "Новое направление"}
        </h1>
        {item && (
          <DeleteButton
            action={deleteCategory.bind(null, item.id)}
            question="Удалить направление?"
          />
        )}
      </div>
      <CategoryEditor
        id={item?.id ?? null}
        initial={
          item
            ? { ...item, slug: item.id }
            : {
                slug: "",
                position: Math.max(0, ...categories.map((c) => c.position)) + 1,
                title: { ru: "", kz: "", en: "" },
                description: { ru: "", kz: "", en: "" },
                icon: "Shield",
              }
        }
      />
    </>
  );
}
