import Link from "next/link";
import { listAttempts, PAGE_SIZE } from "@/db/attempts";
import { listTests } from "@/db/content";
import { requireAdmin } from "@/lib/auth";
import { formatDateTime } from "@/lib/testing";

const positive = (v: string | string[] | undefined) => {
  const n = Number(v);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
};

export default async function ResultsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const query = await searchParams;
  const testId = positive(query.test);
  const page = positive(query.page) ?? 1;
  const tests = listTests();
  const { items, count } = listAttempts(testId, page);
  const pages = Math.max(1, Math.ceil(count / PAGE_SIZE));
  const href = (test: number | null, p = 1) =>
    `/admin/results?${new URLSearchParams({
      ...(test !== null && { test: String(test) }),
      ...(p > 1 && { page: String(p) }),
    })}`;

  return (
    <>
      <h1 className="text-2xl font-bold text-text-primary mb-6">
        Результаты тестов
      </h1>
      <div className="flex flex-wrap gap-2 mb-6">
        {[{ id: null, title: "Все тесты" }, ...tests].map((t) => (
          <Link
            key={t.id ?? "all"}
            href={href(t.id)}
            className={`px-3 py-1.5 rounded-lg text-sm ${
              t.id === testId
                ? "bg-accent text-white"
                : "bg-surface-secondary text-text-secondary hover:text-text-primary"
            }`}
          >
            {t.title}
          </Link>
        ))}
      </div>

      {items.length === 0 ? (
        <p className="text-text-secondary">Результатов пока нет.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl bg-surface-secondary border border-border">
          <table className="w-full text-sm text-left">
            <thead className="text-text-secondary">
              <tr>
                {["ФИО", "Регион, станция", "Тест", "Начало", "Результат"].map(
                  (h) => (
                    <th key={h} scope="col" className="px-4 py-3 font-medium">
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-text-primary">
              {items.map((a) => (
                <tr key={a.id}>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/results/${a.id}`}
                      className="text-accent-light hover:underline"
                    >
                      {a.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{a.station}</td>
                  <td className="px-4 py-3">{a.test_title}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {formatDateTime(a.started_at)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap tabular-nums">
                    {a.correct === null
                      ? "Не завершён"
                      : `${a.correct} / ${a.total} (${Math.round((a.correct / a.total) * 100)}%)`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pages > 1 && (
        <div className="flex items-center gap-4 mt-4 text-sm text-text-secondary">
          {page > 1 && <Link href={href(testId, page - 1)}>← Новее</Link>}
          <span>
            Страница {page} из {pages}
          </span>
          {page < pages && <Link href={href(testId, page + 1)}>Старше →</Link>}
        </div>
      )}
    </>
  );
}
