import { notFound } from "next/navigation";
import { deleteTest } from "@/app/admin/actions";
import TestEditor from "@/components/admin/TestEditor";
import { DeleteButton } from "@/components/admin/ui";
import { listTests } from "@/db/content";
import { requireAdmin } from "@/lib/auth";

export default async function TestPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const item = listTests().find((t) => String(t.id) === id);
  if (id !== "new" && !item) notFound();

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-text-primary">
          {item ? item.title : "Новый тест"}
        </h1>
        {item && (
          <DeleteButton
            action={deleteTest.bind(null, item.id)}
            question="Удалить тест? Результаты сохранятся."
          />
        )}
      </div>
      <TestEditor
        id={item?.id ?? null}
        initial={
          item ?? {
            slug: "",
            title: "",
            organization: "",
            durationMinutes: 45,
            published: false,
            chapters: [{ title: "", questions: [] }],
          }
        }
      />
    </>
  );
}
