import { ReactNode } from "react";
import { CheckCircle, XCircle } from "lucide-react";
import { formatDateTime, formatDuration, isLate, LETTERS } from "@/lib/testing";
import { TestOutcome } from "@/types";

export default function TestResult({
  outcome,
  actions,
}: {
  outcome: TestOutcome;
  actions?: ReactNode;
}) {
  const { test, name, station, answers, finishedAt, correct } = outcome;
  const totalQuestions = outcome.total;
  const percent = Math.round((correct / totalQuestions) * 100);
  const elapsed = finishedAt - outcome.startedAt;
  const late = isLate(elapsed, test.durationMinutes);
  const perChapter = test.chapters.map((c, ci) => ({
    title: c.title,
    total: c.questions.length,
    correct: c.questions.filter((q, qi) => answers[ci][qi] === q.correct)
      .length,
  }));

  return (
    <div className="test-result">
      <p className="text-sm text-brand-gold mb-2">{test.organization}</p>
      <h1 className="text-3xl sm:text-4xl font-bold text-text-primary mb-2">
        Результаты теста
      </h1>
      <p className="text-text-secondary mb-8">{test.title}</p>

      <div className="p-6 rounded-xl bg-surface-secondary border border-border mb-6 grid sm:grid-cols-2 gap-4 text-sm">
        <div>
          <p className="text-text-secondary">ФИО</p>
          <p className="text-text-primary font-medium">{name}</p>
        </div>
        <div>
          <p className="text-text-secondary">Регион, станция</p>
          <p className="text-text-primary font-medium">{station}</p>
        </div>
        <div>
          <p className="text-text-secondary">Дата</p>
          <p className="text-text-primary font-medium">
            {formatDateTime(finishedAt)}
          </p>
        </div>
        <div>
          <p className="text-text-secondary">Затраченное время</p>
          <p className="text-text-primary font-medium">
            {formatDuration(elapsed)}
            {late && " (сдано позже отведённого времени)"}
          </p>
        </div>
      </div>

      <div className="p-8 rounded-xl bg-surface-secondary border border-border mb-6 text-center">
        <p className="text-5xl font-bold text-text-primary mb-2">
          {correct} / {totalQuestions}
        </p>
        <p className="text-text-secondary">
          {percent}% правильных ответов
        </p>
      </div>

      <div className="rounded-xl bg-surface-secondary border border-border mb-8 divide-y divide-border">
        {perChapter.map((c, i) => (
          <div
            key={i}
            className="flex items-center justify-between gap-4 px-6 py-4"
          >
            <span className="text-text-primary">
              Глава {i + 1}. {c.title}
            </span>
            <span className="text-text-secondary tabular-nums shrink-0">
              {c.correct} / {c.total}
            </span>
          </div>
        ))}
      </div>

      {actions}

      <h2 className="text-2xl font-semibold text-text-primary mb-6">
        Разбор ответов
      </h2>
      <div className="space-y-10">
        {test.chapters.map((c, ci) => (
          <div key={ci}>
            <h3 className="text-lg font-semibold text-accent-light mb-4">
              Глава {ci + 1}. {c.title}
            </h3>
            <ol className="space-y-4">
              {c.questions.map((q, qi) => {
                const chosen = answers[ci][qi];
                const ok = chosen === q.correct;
                return (
                  <li
                    key={qi}
                    className="p-5 rounded-lg bg-surface-secondary border border-border break-inside-avoid"
                  >
                    <div className="flex gap-3 mb-3">
                      {ok ? (
                        <CheckCircle
                          size={20}
                          className="text-success shrink-0 mt-0.5"
                        />
                      ) : (
                        <XCircle
                          size={20}
                          className="text-red-400 shrink-0 mt-0.5"
                        />
                      )}
                      <p className="text-text-primary">
                        {qi + 1}. {q.text}
                      </p>
                    </div>
                    <div className="pl-8 space-y-1 text-sm">
                      {!ok && (
                        <p className="text-red-400">
                          Ваш ответ:{" "}
                          {chosen === null
                            ? "нет ответа"
                            : `${LETTERS[chosen]}. ${q.options[chosen]}`}
                        </p>
                      )}
                      <p className="text-success">
                        Правильный ответ: {LETTERS[q.correct]}.{" "}
                        {q.options[q.correct]}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        ))}
      </div>
    </div>
  );
}
