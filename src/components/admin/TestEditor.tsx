"use client";

import { useState } from "react";
import { saveTest } from "@/app/admin/actions";
import { importQuestions } from "@/lib/import-questions";
import { LETTERS } from "@/lib/testing";
import type { TestInput } from "@/lib/validate";
import { TestChapter, TestQuestion } from "@/types";
import { cardClass, inputClass, secondaryClass } from "./styles";
import { EditorForm, ErrorText, Field } from "./ui";

const removeClass = "text-sm text-red-400 hover:underline shrink-0";

const newQuestion = (): TestQuestion => ({
  text: "",
  options: ["", "", ""],
  correct: -1,
});

const replaceAt = <T,>(list: T[], index: number, item: T) =>
  list.map((v, i) => (i === index ? item : v));
const removeAt = <T,>(list: T[], index: number) =>
  list.filter((_, i) => i !== index);

export default function TestEditor({
  id,
  initial,
}: {
  id: number | null;
  initial: TestInput;
}) {
  const [test, setTest] = useState(initial);
  const set = (patch: Partial<TestInput>) =>
    setTest((t) => ({ ...t, ...patch }));

  return (
    <EditorForm onSave={() => saveTest(id, test)} backHref="/admin/tests">
      <div className={`${cardClass} grid sm:grid-cols-2 gap-x-4`}>
        <Field label="Название">
          <input
            value={test.title}
            onChange={(e) => set({ title: e.target.value })}
            className={inputClass}
          />
        </Field>
        <Field label="Организация" hint="Необязательно">
          <input
            value={test.organization}
            onChange={(e) => set({ organization: e.target.value })}
            className={inputClass}
          />
        </Field>
        <Field label="Время, минут">
          <input
            type="number"
            min={1}
            value={
              Number.isNaN(test.durationMinutes) ? "" : test.durationMinutes
            }
            onChange={(e) => set({ durationMinutes: e.target.valueAsNumber })}
            className={inputClass}
          />
        </Field>
        <Field
          label="Адрес страницы"
          hint="Латиницей. Пустое поле — адрес создаётся из названия."
        >
          <input
            value={test.slug}
            onChange={(e) => set({ slug: e.target.value })}
            className={inputClass}
          />
        </Field>
        <label className="flex items-center gap-2 text-text-primary">
          <input
            type="checkbox"
            checked={test.published}
            onChange={(e) => set({ published: e.target.checked })}
            className="accent-accent"
          />
          Опубликован на сайте
        </label>
      </div>

      {test.chapters.map((chapter, ci) => (
        <ChapterEditor
          key={ci}
          index={ci}
          chapter={chapter}
          onChange={(c) => set({ chapters: replaceAt(test.chapters, ci, c) })}
          onRemove={
            test.chapters.length > 1
              ? () => set({ chapters: removeAt(test.chapters, ci) })
              : undefined
          }
        />
      ))}

      <button
        type="button"
        onClick={() =>
          set({ chapters: [...test.chapters, { title: "", questions: [] }] })
        }
        className={secondaryClass}
      >
        Добавить главу
      </button>
    </EditorForm>
  );
}

function ChapterEditor({
  index,
  chapter,
  onChange,
  onRemove,
}: {
  index: number;
  chapter: TestChapter;
  onChange: (chapter: TestChapter) => void;
  onRemove?: () => void;
}) {
  const [importing, setImporting] = useState(false);
  const [source, setSource] = useState("");
  const [error, setError] = useState<string | null>(null);
  const { questions } = chapter;
  const setQuestions = (q: TestQuestion[]) =>
    onChange({ ...chapter, questions: q });

  const runImport = () => {
    const result = importQuestions(source);
    if ("error" in result) return setError(result.error);
    setQuestions([...questions, ...result.questions]);
    setSource("");
    setError(null);
    setImporting(false);
  };

  return (
    <section className={cardClass}>
      <div className="flex items-end gap-4">
        <div className="flex-1">
          <Field label={`Глава ${index + 1}: название`}>
            <input
              value={chapter.title}
              onChange={(e) => onChange({ ...chapter, title: e.target.value })}
              className={inputClass}
            />
          </Field>
        </div>
        {onRemove && (
          <button type="button" onClick={onRemove} className={removeClass}>
            Убрать главу
          </button>
        )}
      </div>

      {questions.map((q, qi) => (
        <QuestionEditor
          key={qi}
          name={`c${index}q${qi}`}
          index={qi}
          question={q}
          onChange={(v) => setQuestions(replaceAt(questions, qi, v))}
          onRemove={() => setQuestions(removeAt(questions, qi))}
        />
      ))}

      {importing && (
        <div className="space-y-3 border-t border-white/10 pt-4">
          <Field
            label="Вопросы списком"
            hint="Вопросы разделяйте пустой строкой. Первая строка — вопрос, дальше варианты. Перед правильным ответом поставьте *."
          >
            <textarea
              rows={12}
              value={source}
              onChange={(e) => setSource(e.target.value)}
              placeholder={
                "1. Текст вопроса?\nА) Первый вариант\n*В) Правильный вариант\nС) Третий вариант"
              }
              className={inputClass}
            />
          </Field>
          <ErrorText error={error} />
          <button type="button" onClick={runImport} className={secondaryClass}>
            Добавить эти вопросы
          </button>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setQuestions([...questions, newQuestion()])}
          className={secondaryClass}
        >
          Добавить вопрос
        </button>
        <button
          type="button"
          onClick={() => setImporting(!importing)}
          className={secondaryClass}
        >
          {importing ? "Скрыть вставку" : "Вставить вопросы списком"}
        </button>
      </div>
    </section>
  );
}

function QuestionEditor({
  name,
  index,
  question,
  onChange,
  onRemove,
}: {
  name: string;
  index: number;
  question: TestQuestion;
  onChange: (question: TestQuestion) => void;
  onRemove: () => void;
}) {
  const { options, correct } = question;
  const removeOption = (oi: number) =>
    onChange({
      ...question,
      options: removeAt(options, oi),
      correct: oi === correct ? -1 : oi < correct ? correct - 1 : correct,
    });

  return (
    <div className="border-t border-white/10 pt-4 space-y-2">
      <div className="flex items-end gap-4">
        <div className="flex-1">
          <Field label={`Вопрос ${index + 1}`}>
            <textarea
              rows={2}
              value={question.text}
              onChange={(e) => onChange({ ...question, text: e.target.value })}
              className={inputClass}
            />
          </Field>
        </div>
        <button type="button" onClick={onRemove} className={removeClass}>
          Убрать вопрос
        </button>
      </div>
      <p className="text-text-secondary text-xs">
        Отметьте кружком правильный ответ.
      </p>
      {options.map((option, oi) => (
        <div key={oi} className="flex items-center gap-3">
          <input
            type="radio"
            name={name}
            aria-label={`Правильный ответ: ${LETTERS[oi]}`}
            checked={correct === oi}
            onChange={() => onChange({ ...question, correct: oi })}
            className="accent-accent"
          />
          <span className="text-text-primary text-sm font-semibold w-4">
            {LETTERS[oi]}
          </span>
          <input
            aria-label={`Вариант ${LETTERS[oi]}`}
            value={option}
            onChange={(e) =>
              onChange({
                ...question,
                options: replaceAt(options, oi, e.target.value),
              })
            }
            className={inputClass}
          />
          {options.length > 2 && (
            <button
              type="button"
              onClick={() => removeOption(oi)}
              aria-label={`Убрать вариант ${LETTERS[oi]}`}
              className={removeClass}
            >
              Убрать
            </button>
          )}
        </div>
      ))}
      {options.length < LETTERS.length && (
        <button
          type="button"
          onClick={() => onChange({ ...question, options: [...options, ""] })}
          className="text-sm text-accent-light hover:underline"
        >
          Добавить вариант
        </button>
      )}
    </div>
  );
}
