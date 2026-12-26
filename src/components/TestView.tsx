"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PublicTest } from "@/types";

// The runner reads saved progress from localStorage, so it renders on the client only.
const TestRunner = dynamic(() => import("./TestRunner"), {
  ssr: false,
  loading: () => (
    <p className="text-text-secondary py-16 text-center">Загрузка теста…</p>
  ),
});

export default function TestView({ test }: { test: PublicTest }) {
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
          <TestRunner test={test} />
        </div>
      </section>
    </div>
  );
}
