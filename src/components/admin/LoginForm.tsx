"use client";

import { useActionState } from "react";
import { login } from "@/app/admin/actions";
import { buttonClass, inputClass } from "./styles";
import { ErrorText, Field } from "./ui";

export default function LoginForm() {
  const [error, action, pending] = useActionState(login, null);
  return (
    <form
      action={action}
      className="w-full max-w-sm p-8 rounded-xl bg-surface-secondary border border-border space-y-5"
    >
      <h1 className="text-2xl font-bold text-text-primary">Вход</h1>
      <Field label="Логин">
        <input
          name="login"
          required
          autoComplete="username"
          className={inputClass}
        />
      </Field>
      <Field label="Пароль">
        <input
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className={inputClass}
        />
      </Field>
      <ErrorText error={error} />
      <button disabled={pending} className={`${buttonClass} w-full`}>
        Войти
      </button>
    </form>
  );
}
