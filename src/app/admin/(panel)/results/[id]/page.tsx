import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteAttempt } from "@/app/admin/actions";
import { DeleteButton } from "@/components/admin/ui";
import TestResult from "@/components/TestResult";
import { getAttempt } from "@/db/attempts";
import { requireAdmin } from "@/lib/auth";

export default async function ResultPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const id = Number((await params).id);
  const attempt = Number.isSafeInteger(id) ? getAttempt(id) : null;
  if (!attempt) notFound();

  return (
    <div className="max-w-4xl">
      <div className="print:hidden flex flex-wrap items-center justify-between gap-4 mb-6">
        <Link
          href="/admin/results"
          className="text-sm text-text-secondary hover:text-text-primary"
        >
          ← Все результаты
        </Link>
        <DeleteButton
          action={deleteAttempt.bind(null, id)}
          question="Удалить результат?"
        />
      </div>
      {attempt.outcome ? (
        <TestResult outcome={attempt.outcome} />
      ) : (
        <p className="text-text-primary">
          {attempt.name}, {attempt.station}: тест начат, но не завершён.
        </p>
      )}
    </div>
  );
}
