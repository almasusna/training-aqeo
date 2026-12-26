"use client";

import { useEffect, useState } from "react";
import {
  Clock,
  Printer,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
} from "lucide-react";
import { startAttempt, submitAttempt } from "@/app/(site)/testing/actions";
import { formatDuration, LETTERS } from "@/lib/testing";
import { PublicTest, TestAnswers, TestOutcome } from "@/types";
import TestResult from "./TestResult";

type Stage = "register" | "test" | "submit" | "result";

interface Progress {
  stage: Stage;
  name: string;
  station: string;
  answers: TestAnswers;
  startedAt: number;
  /** Identifies the attempt on the server. */
  token: string | null;
  /** The test as it was at the start, in case it is edited meanwhile. */
  test: PublicTest | null;
  outcome: TestOutcome | null;
}

const EMPTY: Progress = {
  stage: "register",
  name: "",
  station: "",
  answers: [],
  startedAt: 0,
  token: null,
  test: null,
  outcome: null,
};

const storageKey = (slug: string) => `test-attempt:${slug}`;

function loadProgress(slug: string): Progress {
  try {
    const raw = localStorage.getItem(storageKey(slug));
    if (raw) return { ...EMPTY, ...JSON.parse(raw) };
  } catch {
    // Corrupt or unavailable storage: start fresh.
  }
  return EMPTY;
}

const inputClass =
  "w-full px-4 py-2.5 rounded-lg bg-surface-tertiary border border-border text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors";

export default function TestRunner({ test: current }: { test: PublicTest }) {
  const { slug } = current;
  const [progress, setProgress] = useState<Progress>(() => loadProgress(slug));
  const [chapterIndex, setChapterIndex] = useState(0);
  const [confirmFinish, setConfirmFinish] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [starting, setStarting] = useState(false);
  const [startFailed, setStartFailed] = useState(false);
  const [submitError, setSubmitError] = useState<"network" | "missing" | null>(
    null,
  );

  const test = progress.test ?? current;
  const { stage, token, answers } = progress;
  const deadline = progress.startedAt + test.durationMinutes * 60 * 1000;

  // Persist every change so a page reload does not lose answers.
  useEffect(() => {
    try {
      localStorage.setItem(storageKey(slug), JSON.stringify(progress));
    } catch {
      // Storage unavailable: the test still works, but not across reloads.
    }
  }, [progress, slug]);

  // Tick the clock while the test is running; finish automatically at the deadline.
  useEffect(() => {
    if (stage !== "test") return;
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (t >= deadline) setProgress((p) => ({ ...p, stage: "submit" }));
    }, 1000);
    return () => clearInterval(id);
  }, [stage, deadline]);

  // The server grades the answers. Sending twice is safe: it grades only once.
  useEffect(() => {
    if (stage !== "submit" || submitError !== null || token === null) return;
    let ignore = false;
    submitAttempt(token, answers).then(
      (outcome) => {
        if (ignore) return;
        if (outcome) setProgress((p) => ({ ...p, stage: "result", outcome }));
        else setSubmitError("missing");
      },
      () => {
        if (!ignore) setSubmitError("network");
      },
    );
    return () => {
      ignore = true;
    };
  }, [stage, submitError, token, answers]);

  const update = (patch: Partial<Progress>) =>
    setProgress((p) => ({ ...p, ...patch }));

  const start = async () => {
    setStarting(true);
    setStartFailed(false);
    try {
      const attempt = await startAttempt(slug, progress.name, progress.station);
      if (!attempt) throw new Error("Test is not available");
      const t = Date.now();
      setNow(t);
      setChapterIndex(0);
      update({
        stage: "test",
        startedAt: t,
        token: attempt.token,
        test: attempt.test,
        answers: attempt.test.chapters.map((c) => c.questions.map(() => null)),
      });
    } catch {
      setStartFailed(true);
    } finally {
      setStarting(false);
    }
  };

  const finish = () => {
    setConfirmFinish(false);
    update({ stage: "submit" });
    window.scrollTo({ top: 0 });
  };

  const restart = () => {
    setConfirmFinish(false);
    setSubmitError(null);
    setChapterIndex(0);
    setProgress(EMPTY);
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
            Вопросов: {totalQuestions} • Глав: {test.chapters.length}
          </p>
          <p>
            В каждом вопросе выберите один правильный вариант ответа.
            Время на тест: {test.durationMinutes} минут. По истечении
            времени тест завершится автоматически.
          </p>
        </div>

        <form
          className="p-8 rounded-xl bg-surface-secondary border border-border space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            if (canStart && !starting) start();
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
            disabled={!canStart || starting}
            className="w-full px-6 py-3 bg-accent hover:bg-accent-light disabled:opacity-40 disabled:hover:bg-accent text-white font-semibold rounded-lg transition-all"
          >
            {starting ? "Загрузка…" : "Начать тест"}
          </button>
          {startFailed && (
            <p role="alert" className="text-red-400 text-sm">
              Не удалось начать тест. Обновите страницу и попробуйте ещё раз.
            </p>
          )}
        </form>
      </div>
    );
  }

  // ---------- Sending answers ----------
  if (progress.stage === "submit") {
    return (
      <div className="p-8 rounded-xl bg-surface-secondary border border-border text-center">
        {submitError === null ? (
          <p className="text-text-secondary">Отправка ответов…</p>
        ) : (
          <div role="alert">
            <p className="text-text-primary font-medium mb-2">
              {submitError === "missing"
                ? "Эта попытка не найдена на сервере."
                : "Не удалось отправить ответы."}
            </p>
            <p className="text-text-secondary mb-6">
              {submitError === "missing"
                ? "Начните тест заново."
                : "Ответы сохранены на этом устройстве. Проверьте интернет и повторите, при необходимости обновите страницу."}
            </p>
            <button
              onClick={
                submitError === "missing" ? restart : () => setSubmitError(null)
              }
              className="px-5 py-2.5 bg-accent hover:bg-accent-light text-white font-semibold rounded-lg transition-colors"
            >
              {submitError === "missing" ? "Начать заново" : "Повторить"}
            </button>
          </div>
        )}
      </div>
    );
  }

  // ---------- Results ----------
  if (progress.stage === "result" && progress.outcome) {
    return (
      <TestResult
        outcome={progress.outcome}
        actions={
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
        }
      />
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
                key={ci}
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
