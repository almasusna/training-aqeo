"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getTest } from "@/lib/tests";

// The runner reads saved progress from localStorage, so it renders on the client only.
const TestRunner = dynamic(() => import("@/components/TestRunner"), {
  ssr: false,
  loading: () => (
    <p className="text-text-secondary py-16 text-center">Загрузка теста…</p>
  ),
});

export default function TestPage() {
  const params = useParams();
  const test = getTest(params.slug as string);

  return (
    <div className="pt-20">
      <section className="py-12 bg-surface-primary">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            href="/testing"
            className="print:hidden inline-flex items-center gap-2 text-text-secondary hover:text-accent transition-colors text-sm mb-8"
          >
            <ArrowLeft size={16} />
            Все тесты
          </Link>
          {test ? (
            <TestRunner test={test} />
          ) : (
            <p className="text-text-secondary">Тест не найден</p>
          )}
        </div>
      </section>
    </div>
  );
}
