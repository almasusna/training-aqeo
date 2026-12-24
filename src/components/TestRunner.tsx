"use client";

import { useEffect, useState } from "react";
import {
  Clock,
  CheckCircle,
  XCircle,
  Printer,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
} from "lucide-react";
import { Test } from "@/types";

const LETTERS = ["А", "В", "С"];

type Stage = "register" | "test" | "result";

interface Progress {
  stage: Stage;
  name: string;
  station: string;
  /** answers[chapter][question] = chosen option index, or null. */
  answers: (number | null)[][];
  startedAt: number | null;
  finishedAt: number | null;
}

function emptyProgress(test: Test): Progress {
  return {
    stage: "register",
    name: "",
    station: "",
    answers: test.chapters.map((c) => c.questions.map(() => null)),
    startedAt: null,
    finishedAt: null,
  };
}

function storageKey(test: Test) {
  return `test-progress:${test.slug}`;
}

function loadProgress(test: Test): Progress {
  try {
    const raw = localStorage.getItem(storageKey(test));
    if (raw) {
      const saved = JSON.parse(raw) as Progress;
      // Discard saved progress if the question set has changed shape.
      const sameShape =
        saved.answers?.length === test.chapters.length &&
        saved.answers.every(
          (a, i) => a.length === test.chapters[i].questions.length,
        );
      if (sameShape) return saved;
    }
  } catch {
    // Corrupt or unavailable storage: start fresh.
  }
  return emptyProgress(test);
}

function formatDuration(ms: number) {
  const total = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

const inputClass =
  "w-full px-4 py-2.5 rounded-lg bg-surface-tertiary border border-border text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors";

export default function TestRunner({ test }: { test: Test }) {
  const [progress, setProgress] = useState<Progress>(() => loadProgress(test));
  const [chapterIndex, setChapterIndex] = useState(0);
  const [confirmFinish, setConfirmFinish] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  const durationMs = test.durationMinutes * 60 * 1000;
  const deadline = (progress.startedAt ?? 0) + durationMs;

  // Persist every change so a page reload does not lose answers.
  useEffect(() => {
    localStorage.setItem(storageKey(test), JSON.stringify(progress));
  }, [progress, test]);

  // Tick the clock while the test is running; finish automatically at the deadline.
  useEffect(() => {
    if (progress.stage !== "test") return;
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (t >= deadline) {
        setProgress((p) =>
          p.stage === "test"
            ? { ...p, stage: "result", finishedAt: deadline }
            : p,
        );
      }
    }, 1000);
    return () => clearInterval(id);
  }, [progress.stage, deadline]);

  const update = (patch: Partial<Progress>) =>
    setProgress((p) => ({ ...p, ...patch }));

  const start = () => {
    const t = Date.now();
    setNow(t);
    setChapterIndex(0);
    update({ stage: "test", startedAt: t, finishedAt: null });
  };

  const finish = () => {
    setConfirmFinish(false);
    update({ stage: "result", finishedAt: Math.min(Date.now(), deadline) });
    window.scrollTo({ top: 0 });
  };

  const restart = () => {
    setConfirmFinish(false);
    setChapterIndex(0);
    setProgress(emptyProgress(test));
    window.scrollTo({ top: 0 });
  };

  const choose = (qi: number, oi: number) =>
    setProgress((p) => ({
      ...p,
      answers: p.answers.map((a, ci) =>
        ci === chapterIndex ? a.map((v, i) => (i === qi ? oi : v)) : a,
      ),
    }));

  const totalQuestions = test.chapters.reduce(
    (n, c) => n + c.questions.length,
    0,
  );
  const answeredCount = progress.answers.flat().filter((a) => a !== null).length;

  // ---------- Registration ----------
  if (progress.stage === "register") {
    const canStart =
      progress.name.trim().length > 0 && progress.station.trim().length > 0;
    return (
      <div>
        <p className="text-sm text-brand-gold mb-2">{test.organization}</p>
        <h1 className="text-3xl sm:text-4xl font-bold text-text-primary mb-6">
          {test.title}
        </h1>

        <div className="p-6 rounded-xl bg-surface-secondary border border-border mb-6 text-text-secondary space-y-2">
          <p>
            {totalQuestions} вопросов • {test.chapters.length} главы • 3
            варианта ответа
          </p>
          <p>
            В каждом вопросе выберите один правильный вариант ответа (А, В или
            С). Время на тест: {test.durationMinutes} минут. По истечении
            времени тест завершится автоматически.
          </p>
        </div>

        <form
          className="p-8 rounded-xl bg-surface-secondary border border-border space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            if (canStart) start();
          }}
        >
          <h2 className="text-xl font-semibold text-text-primary">
            Регистрация на тест
          </h2>
          <div>
            <label
              htmlFor="test-name"
              className="block text-text-secondary text-sm mb-1.5"
            >
              ФИО полностью
            </label>
            <input
              id="test-name"
              type="text"
              required
              autoComplete="name"
              value={progress.name}
              onChange={(e) => update({ name: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label
              htmlFor="test-station"
              className="block text-text-secondary text-sm mb-1.5"
            >
              Регион, название станции
            </label>
            <input
              id="test-station"
              type="text"
              required
              value={progress.station}
              onChange={(e) => update({ station: e.target.value })}
              className={inputClass}
            />
          </div>
          <button
            type="submit"
            disabled={!canStart}
            className="w-full px-6 py-3 bg-accent hover:bg-accent-light disabled:opacity-40 disabled:hover:bg-accent text-white font-semibold rounded-lg transition-all"
          >
            Начать тест
          </button>
        </form>
      </div>
    );
  }

  // ---------- Results ----------
  if (progress.stage === "result") {
    const perChapter = test.chapters.map((c, ci) => ({
      title: c.title,
      total: c.questions.length,
      correct: c.questions.filter(
        (q, qi) => progress.answers[ci][qi] === q.correct,
      ).length,
    }));
    const correct = perChapter.reduce((n, c) => n + c.correct, 0);
    const percent = Math.round((correct / totalQuestions) * 100);
    const elapsed = (progress.finishedAt ?? now) - (progress.startedAt ?? now);
    const timedOut = elapsed >= durationMs;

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
            <p className="text-text-primary font-medium">{progress.name}</p>
          </div>
          <div>
            <p className="text-text-secondary">Регион, станция</p>
            <p className="text-text-primary font-medium">{progress.station}</p>
          </div>
          <div>
            <p className="text-text-secondary">Дата</p>
            <p className="text-text-primary font-medium">
              {new Date(progress.finishedAt ?? now).toLocaleString("ru-RU")}
            </p>
          </div>
          <div>
            <p className="text-text-secondary">Затраченное время</p>
            <p className="text-text-primary font-medium">
              {formatDuration(elapsed)}
              {timedOut && " (время истекло)"}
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
              key={c.title}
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

        <div className="print:hidden flex flex-wrap gap-3 mb-12">
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-accent hover:bg-accent-light text-white font-semibold rounded-lg transition-colors"
          >
            <Printer size={18} />
            Распечатать результат
          </button>
          <button
            onClick={restart}
            className="inline-flex items-center gap-2 px-5 py-2.5 border border-border text-text-primary hover:border-accent rounded-lg transition-colors"
          >
            <RotateCcw size={18} />
            Пройти заново
          </button>
        </div>

        <h2 className="text-2xl font-semibold text-text-primary mb-6">
          Разбор ответов
        </h2>
        <div className="space-y-10">
          {test.chapters.map((c, ci) => (
            <div key={c.title}>
              <h3 className="text-lg font-semibold text-accent-light mb-4">
                Глава {ci + 1}. {c.title}
              </h3>
              <ol className="space-y-4">
                {c.questions.map((q, qi) => {
                  const chosen = progress.answers[ci][qi];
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

  // ---------- Test in progress ----------
  const chapter = test.chapters[chapterIndex];
  const remaining = deadline - now;
  const lowTime = remaining < 5 * 60 * 1000;
  const unanswered = totalQuestions - answeredCount;
  const isLast = chapterIndex === test.chapters.length - 1;

  return (
    <div>
      {/* Sticky status bar: timer, progress, chapter tabs */}
      <div className="sticky top-16 z-40 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 py-3 bg-surface-primary/95 backdrop-blur-md border-b border-border mb-8">
        <div className="flex items-center justify-between gap-4 mb-3">
          <span className="text-sm text-text-secondary">
            Отвечено: {answeredCount} из {totalQuestions}
          </span>
          <span
            className={`flex items-center gap-2 font-semibold tabular-nums ${
              lowTime ? "text-red-400" : "text-text-primary"
            }`}
            aria-live="polite"
          >
            <Clock size={18} />
            {formatDuration(remaining)}
          </span>
        </div>
        <div className="flex gap-2 overflow-x-auto">
          {test.chapters.map((c, ci) => {
            const done = progress.answers[ci].filter((a) => a !== null).length;
            return (
              <button
                key={c.title}
                onClick={() => {
                  setChapterIndex(ci);
                  window.scrollTo({ top: 0 });
                }}
                className={`shrink-0 px-3 py-1.5 rounded-lg text-sm transition-colors ${
                  ci === chapterIndex
                    ? "bg-accent text-white"
                    : "bg-surface-secondary text-text-secondary hover:text-text-primary"
                }`}
              >
                Глава {ci + 1}{" "}
                <span className="opacity-75">
                  ({done}/{c.questions.length})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <h2 className="text-2xl font-bold text-text-primary mb-6">
        Глава {chapterIndex + 1}. {chapter.title}
      </h2>

      <ol className="space-y-6">
        {chapter.questions.map((q, qi) => {
          const chosen = progress.answers[chapterIndex][qi];
          return (
            <li
              key={`${chapterIndex}-${qi}`}
              className="p-6 rounded-xl bg-surface-secondary border border-border"
            >
              <fieldset>
                <legend className="text-text-primary font-medium mb-4">
                  {qi + 1}. {q.text}
                </legend>
                <div className="space-y-2">
                  {q.options.map((opt, oi) => (
                    <label
                      key={oi}
                      className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                        chosen === oi
                          ? "border-accent bg-accent/10"
                          : "border-border hover:border-accent/40"
                      }`}
                    >
                      <input
                        type="radio"
                        name={`q-${chapterIndex}-${qi}`}
                        checked={chosen === oi}
                        onChange={() => choose(qi, oi)}
                        className="mt-1 accent-accent"
                      />
                      <span className="text-text-secondary">
                        <span className="font-semibold text-text-primary">
                          {LETTERS[oi]}.
                        </span>{" "}
                        {opt}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </li>
          );
        })}
      </ol>

      <div className="flex flex-wrap items-center justify-between gap-3 mt-8">
        <button
          onClick={() => {
            setChapterIndex(chapterIndex - 1);
            window.scrollTo({ top: 0 });
          }}
          disabled={chapterIndex === 0}
          className="inline-flex items-center gap-1 px-4 py-2.5 border border-border text-text-primary rounded-lg hover:border-accent disabled:opacity-30 disabled:hover:border-border transition-colors"
        >
          <ChevronLeft size={18} />
          Назад
        </button>
        {isLast ? (
          <button
            onClick={() => (unanswered > 0 ? setConfirmFinish(true) : finish())}
            className="px-6 py-2.5 bg-accent hover:bg-accent-light text-white font-semibold rounded-lg transition-colors"
          >
            Завершить тест
          </button>
        ) : (
          <button
            onClick={() => {
              setChapterIndex(chapterIndex + 1);
              window.scrollTo({ top: 0 });
            }}
            className="inline-flex items-center gap-1 px-4 py-2.5 bg-accent hover:bg-accent-light text-white font-semibold rounded-lg transition-colors"
          >
            Далее
            <ChevronRight size={18} />
          </button>
        )}
      </div>

      {!isLast && (
        <div className="mt-4 text-right">
          <button
            onClick={() => (unanswered > 0 ? setConfirmFinish(true) : finish())}
            className="text-sm text-text-secondary hover:text-accent transition-colors"
          >
            Завершить тест досрочно
          </button>
        </div>
      )}

      {confirmFinish && (
        <div
          role="alertdialog"
          aria-labelledby="confirm-finish-title"
          className="mt-6 p-6 rounded-xl border border-brand-gold/50 bg-brand-gold/10"
        >
          <p
            id="confirm-finish-title"
            className="flex items-center gap-2 text-text-primary font-medium mb-4"
          >
            <AlertTriangle size={18} className="text-brand-gold" />
            Без ответа осталось вопросов: {unanswered}. Завершить тест?
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={finish}
              className="px-5 py-2 bg-accent hover:bg-accent-light text-white font-semibold rounded-lg transition-colors"
            >
              Да, завершить
            </button>
            <button
              onClick={() => setConfirmFinish(false)}
              className="px-5 py-2 border border-border text-text-primary hover:border-accent rounded-lg transition-colors"
            >
              Вернуться к вопросам
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
