"use client";

import Link from "next/link";
import { ReactNode, useState, useTransition } from "react";
import type { ActionResult } from "@/app/admin/actions";
import { Locale } from "@/types";
import { buttonClass, inputClass, secondaryClass } from "./styles";

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="block text-text-secondary text-sm mb-1">{label}</span>
      {children}
      {hint && (
        <span className="block text-text-secondary text-xs mt-1">{hint}</span>
      )}
    </label>
  );
}

export function ErrorText({ error }: { error: string | null }) {
  return error ? (
    <p role="alert" className="text-red-400 text-sm">
      {error}
    </p>
  ) : null;
}

const LANGS: { id: Locale; label: string }[] = [
  { id: "ru", label: "RU" },
  { id: "kz", label: "KZ" },
  { id: "en", label: "EN" },
];

/** The same text in three languages. */
export function LocalizedField({
  label,
  hint,
  rows = 2,
  value,
  onChange,
}: {
  label: string;
  hint?: string;
  rows?: number;
  value: Record<Locale, string>;
  onChange: (value: Record<Locale, string>) => void;
}) {
  return (
    <fieldset>
      <legend className="text-text-primary font-medium mb-1">{label}</legend>
      {hint && <p className="text-text-secondary text-sm mb-2">{hint}</p>}
      <div className="grid md:grid-cols-3 gap-3">
        {LANGS.map((l) => (
          <Field key={l.id} label={l.label}>
            <textarea
              rows={rows}
              value={value[l.id]}
              onChange={(e) => onChange({ ...value, [l.id]: e.target.value })}
              className={inputClass}
            />
          </Field>
        ))}
      </div>
    </fieldset>
  );
}

/** Save and cancel buttons with the error returned by the server. */
export function EditorForm({
  onSave,
  backHref,
  children,
}: {
  onSave: () => Promise<ActionResult>;
  backHref: string;
  children: ReactNode;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        startTransition(async () => setError(await onSave()));
      }}
    >
      {children}
      <div className="sticky bottom-0 py-4 bg-surface-primary border-t border-border space-y-3">
        <ErrorText error={error} />
        <div className="flex items-center gap-3">
          <button disabled={pending} className={buttonClass}>
            {pending ? "Сохранение…" : "Сохранить"}
          </button>
          <Link href={backHref} className={secondaryClass}>
            Отмена
          </Link>
        </div>
      </div>
    </form>
  );
}

export function DeleteButton({
  action,
  question,
}: {
  action: () => Promise<ActionResult>;
  question: string;
}) {
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  if (!asking)
    return (
      <button
        type="button"
        onClick={() => setAsking(true)}
        className="text-sm text-red-400 hover:underline"
      >
        Удалить
      </button>
    );
  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <span className="text-text-primary">{question}</span>
      <button
        type="button"
        disabled={pending}
        onClick={() => startTransition(async () => setError(await action()))}
        className="px-4 py-2 bg-red-700 hover:bg-red-600 text-white rounded-lg"
      >
        Да, удалить
      </button>
      <button
        type="button"
        onClick={() => {
          setAsking(false);
          setError(null);
        }}
        className={secondaryClass}
      >
        Отмена
      </button>
      <ErrorText error={error} />
    </div>
  );
}
