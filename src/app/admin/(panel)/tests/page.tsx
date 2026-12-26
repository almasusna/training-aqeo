import Link from "next/link";
import { buttonClass } from "@/components/admin/styles";
import { listTests } from "@/db/content";
import { requireAdmin } from "@/lib/auth";

export default async function TestsPage() {
  await requireAdmin();
  const tests = listTests();
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-text-primary">Тесты</h1>
        <Link href="/admin/tests/new" className={buttonClass}>
          Добавить тест
        </Link>
      </div>
      <ul className="rounded-xl bg-surface-secondary border border-border divide-y divide-white/10">
        {tests.map((test) => (
          <li key={test.id}>
            <Link
              href={`/admin/tests/${test.id}`}
              className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 py-4 hover:bg-white/5"
            >
              <span className="text-text-primary font-medium">
                {test.title}
              </span>
              <span className="text-text-secondary text-sm">
                {test.published ? "Опубликован" : "Черновик"} • Вопросов:{" "}
                {test.chapters.reduce((n, c) => n + c.questions.length, 0)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
