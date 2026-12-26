"use client";

import Link from "next/link";
import { Clock, ListChecks, ArrowRight } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";
import { PublicTest } from "@/types";
import SectionTag from "./SectionTag";

export default function TestList({ tests }: { tests: PublicTest[] }) {
  const { locale } = useLocale();

  const subtitle =
    locale === "ru"
      ? "Проверка знаний по итогам обучения. Выберите тест, укажите свои данные и ответьте на вопросы в отведённое время."
      : locale === "kz"
        ? "Оқу қорытындысы бойынша білімді тексеру. Тестті таңдап, деректеріңізді енгізіп, белгіленген уақытта сұрақтарға жауап беріңіз."
        : "Knowledge check after training. Choose a test, enter your details and answer the questions within the time limit.";

  return (
    <div className="pt-20">
      <section className="py-16 bg-surface-primary">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTag
            tag={
              locale === "ru"
                ? "Тестирование"
                : locale === "kz"
                  ? "Тестілеу"
                  : "Testing"
            }
          />
          <h1 className="text-4xl sm:text-5xl font-bold text-text-primary mb-4">
            {locale === "ru"
              ? "Тестирование"
              : locale === "kz"
                ? "Тестілеу"
                : "Testing"}
          </h1>
          <p className="text-lg text-text-secondary max-w-3xl mb-12">
            {subtitle}
          </p>

          <div className="grid gap-6">
            {tests.map((test) => {
              const count = test.chapters.reduce(
                (n, c) => n + c.questions.length,
                0,
              );
              return (
                <Link
                  key={test.slug}
                  href={`/testing/${test.slug}`}
                  className="group p-8 rounded-xl bg-surface-secondary border border-border hover:border-accent/50 transition-colors"
                >
                  <p className="text-sm text-brand-gold mb-2">
                    {test.organization}
                  </p>
                  <h2 className="text-2xl font-semibold text-text-primary mb-4 group-hover:text-accent-light transition-colors">
                    {test.title}
                  </h2>
                  <ul className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-text-secondary mb-5">
                    {test.chapters.map((c, i) => (
                      <li key={i}>
                        {i + 1}. {c.title}
                      </li>
                    ))}
                  </ul>
                  <div className="flex flex-wrap items-center gap-6 text-sm text-text-secondary">
                    <span className="flex items-center gap-2">
                      <ListChecks size={16} className="text-accent" />
                      {count} вопросов
                    </span>
                    <span className="flex items-center gap-2">
                      <Clock size={16} className="text-accent" />
                      {test.durationMinutes} минут
                    </span>
                    <span className="ml-auto flex items-center gap-1 text-accent font-medium">
                      Начать
                      <ArrowRight
                        size={16}
                        className="group-hover:translate-x-1 transition-transform"
                      />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
