"use client";

import { useState } from "react";
import { saveCourse } from "@/app/admin/actions";
import type { CourseInput } from "@/lib/validate";
import { CategoryInfo, Locale } from "@/types";
import { cardClass, inputClass } from "./styles";
import { EditorForm, Field, LocalizedField } from "./ui";

const join = (p: Record<Locale, string[]>) => ({
  ru: p.ru.join("\n"),
  kz: p.kz.join("\n"),
  en: p.en.join("\n"),
});

export default function CourseEditor({
  id,
  initial,
  categories,
}: {
  id: string | null;
  initial: CourseInput;
  categories: CategoryInfo[];
}) {
  const [course, setCourse] = useState(initial);
  const [program, setProgram] = useState(() => join(initial.program));
  const set = (patch: Partial<CourseInput>) =>
    setCourse((c) => ({ ...c, ...patch }));

  const save = () =>
    saveCourse(id, {
      ...course,
      program: {
        ru: program.ru.split("\n"),
        kz: program.kz.split("\n"),
        en: program.en.split("\n"),
      },
    });

  const input = (key: "duration" | "format" | "price" | "groupSize") => (
    <input
      value={course[key] ?? ""}
      onChange={(e) => set({ [key]: e.target.value })}
      className={inputClass}
    />
  );

  return (
    <EditorForm onSave={save} backHref="/admin/courses">
      <div className={cardClass}>
        <LocalizedField
          label="Название"
          hint="Если перевод не заполнен, на сайте показывается русский текст."
          value={course.title}
          onChange={(title) => set({ title })}
        />
        <LocalizedField
          label="Краткое описание"
          rows={4}
          value={course.shortDescription}
          onChange={(shortDescription) => set({ shortDescription })}
        />
        <LocalizedField
          label="Программа"
          hint="Каждый пункт с новой строки."
          rows={12}
          value={program}
          onChange={setProgram}
        />
      </div>
      <div className={`${cardClass} grid sm:grid-cols-2 gap-x-4`}>
        <Field label="Направление">
          <select
            value={course.category}
            onChange={(e) => set({ category: e.target.value })}
            className={inputClass}
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title.ru}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Длительность">{input("duration")}</Field>
        <Field label="Формат">{input("format")}</Field>
        <Field label="Стоимость" hint="Необязательно">
          {input("price")}
        </Field>
        <Field label="Размер группы" hint="Необязательно">
          {input("groupSize")}
        </Field>
        <Field
          label="Порядок"
          hint="Меньше — выше в списке. Первые 4 курса показаны на главной."
        >
          <input
            type="number"
            min={0}
            value={Number.isNaN(course.position) ? "" : course.position}
            onChange={(e) => set({ position: e.target.valueAsNumber })}
            className={inputClass}
          />
        </Field>
        <Field
          label="Адрес страницы"
          hint="Латиницей. Пустое поле — адрес создаётся из названия."
        >
          <input
            value={course.slug}
            onChange={(e) => set({ slug: e.target.value })}
            className={inputClass}
          />
        </Field>
        <label className="flex items-center gap-2 text-text-primary">
          <input
            type="checkbox"
            checked={course.certificate}
            onChange={(e) => set({ certificate: e.target.checked })}
            className="accent-accent"
          />
          Выдаётся сертификат
        </label>
      </div>
    </EditorForm>
  );
}
