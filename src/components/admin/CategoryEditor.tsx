"use client";

import { useState } from "react";
import { saveCategory } from "@/app/admin/actions";
import { CategoryIcon, ICON_NAMES } from "@/components/CategoryIcon";
import type { CategoryInput } from "@/lib/validate";
import { cardClass, inputClass } from "./styles";
import { EditorForm, Field, LocalizedField } from "./ui";

export default function CategoryEditor({
  id,
  initial,
}: {
  id: string | null;
  initial: CategoryInput;
}) {
  const [category, setCategory] = useState(initial);
  const set = (patch: Partial<CategoryInput>) =>
    setCategory((c) => ({ ...c, ...patch }));

  return (
    <EditorForm
      onSave={() => saveCategory(id, category)}
      backHref="/admin/categories"
    >
      <div className={cardClass}>
        <LocalizedField
          label="Название"
          hint="Если перевод не заполнен, на сайте показывается русский текст."
          value={category.title}
          onChange={(title) => set({ title })}
        />
        <LocalizedField
          label="Описание"
          rows={4}
          value={category.description}
          onChange={(description) => set({ description })}
        />
        <fieldset>
          <legend className="text-text-secondary text-sm mb-1">Иконка</legend>
          <div className="flex flex-wrap gap-2">
            {ICON_NAMES.map((name) => (
              <label
                key={name}
                className={`p-3 rounded-lg border cursor-pointer has-focus-visible:ring-2 has-focus-visible:ring-accent-light ${
                  category.icon === name
                    ? "border-accent-light bg-accent/20 text-text-primary"
                    : "border-white/10 text-text-secondary"
                }`}
              >
                <input
                  type="radio"
                  name="icon"
                  aria-label={name}
                  checked={category.icon === name}
                  onChange={() => set({ icon: name })}
                  className="sr-only"
                />
                <CategoryIcon name={name} size={24} />
              </label>
            ))}
          </div>
        </fieldset>
        <Field label="Порядок" hint="Меньше — выше в списке.">
          <input
            type="number"
            min={0}
            value={Number.isNaN(category.position) ? "" : category.position}
            onChange={(e) => set({ position: e.target.valueAsNumber })}
            className={inputClass}
          />
        </Field>
        {id === null && (
          <Field
            label="Код для ссылки"
            hint="Латиницей. Пустое поле — код создаётся из названия. Позже изменить нельзя."
          >
            <input
              value={category.slug}
              onChange={(e) => set({ slug: e.target.value })}
              className={inputClass}
            />
          </Field>
        )}
      </div>
    </EditorForm>
  );
}
