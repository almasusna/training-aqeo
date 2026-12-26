import { CategoryInfo, Course, Locale, Test } from "@/types";
import { LETTERS } from "./testing";

export type CourseInput = Omit<Course, "id"> & { position: number };
export type CategoryInput = Omit<CategoryInfo, "id"> & {
  slug: string;
  position: number;
};
export type TestInput = Test & { published: boolean };

/** Thrown with a message meant for the admin. */
export class InputError extends Error {}

const LOCALES: Locale[] = ["ru", "kz", "en"];

const TRANSLIT: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z",
  и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r",
  с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "ts", ч: "ch", ш: "sh",
  щ: "sch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
  ә: "a", ғ: "g", қ: "k", ң: "n", ө: "o", ұ: "u", ү: "u", һ: "h", і: "i",
};

const slugify = (s: string) =>
  [...s.toLowerCase()]
    .map((ch) => TRANSLIT[ch] ?? ch)
    .join("")
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 80)
    .replace(/^-+|-+$/g, "");

const obj = (v: unknown): Record<string, unknown> =>
  v !== null && typeof v === "object" ? (v as Record<string, unknown>) : {};

const text = (v: unknown, max = 2000) =>
  typeof v === "string" ? v.trim().slice(0, max) : "";

function required(v: unknown, label: string) {
  const s = text(v);
  if (!s) throw new InputError(`Заполните поле «${label}».`);
  return s;
}

const lines = (v: unknown) =>
  (Array.isArray(v) ? v : []).map((s) => text(s)).filter(Boolean);

function localized(v: unknown, label: string): Record<Locale, string> {
  const o = obj(v);
  return {
    ru: required(o.ru, `${label} (RU)`),
    kz: text(o.kz),
    en: text(o.en),
  };
}

function integer(v: unknown, label: string, min: number, max: number) {
  if (typeof v !== "number" || !Number.isInteger(v) || v < min || v > max)
    throw new InputError(`«${label}»: укажите целое число от ${min} до ${max}.`);
  return v;
}

function slug(v: unknown, title: string) {
  const s = slugify(text(v) || title);
  if (!s) throw new InputError("Укажите адрес страницы латиницей.");
  return s;
}

export function parseCourse(input: unknown): CourseInput {
  const o = obj(input);
  const title = localized(o.title, "Название");
  const program = obj(o.program);
  const parsed = Object.fromEntries(
    LOCALES.map((l) => [l, lines(program[l])]),
  ) as Record<Locale, string[]>;
  if (parsed.ru.length === 0)
    throw new InputError("Заполните поле «Программа (RU)».");
  return {
    slug: slug(o.slug, title.ru),
    category: required(o.category, "Направление"),
    position: integer(o.position, "Порядок", 0, 9999),
    title,
    shortDescription: localized(o.shortDescription, "Краткое описание"),
    duration: required(o.duration, "Длительность"),
    format: required(o.format, "Формат"),
    price: text(o.price) || undefined,
    groupSize: text(o.groupSize) || undefined,
    certificate: o.certificate === true,
    program: parsed,
  };
}

export function parseCategory(input: unknown): CategoryInput {
  const o = obj(input);
  const title = localized(o.title, "Название");
  return {
    slug: slug(o.slug, title.ru),
    position: integer(o.position, "Порядок", 0, 9999),
    title,
    description: localized(o.description, "Описание"),
    icon: required(o.icon, "Иконка"),
  };
}

export function parseTest(input: unknown): TestInput {
  const o = obj(input);
  const title = required(o.title, "Название");
  const chapters = (Array.isArray(o.chapters) ? o.chapters : []).map(
    (c, ci) => {
      const chapter = obj(c);
      const questions = Array.isArray(chapter.questions)
        ? chapter.questions
        : [];
      if (questions.length === 0)
        throw new InputError(`Глава ${ci + 1}: добавьте хотя бы один вопрос.`);
      return {
        title: required(chapter.title, `Глава ${ci + 1}: название`),
        questions: questions.map((q, qi) => {
          const question = obj(q);
          const where = `Глава ${ci + 1}, вопрос ${qi + 1}`;
          const options = Array.isArray(question.options)
            ? question.options
            : [];
          if (options.length < 2 || options.length > LETTERS.length)
            throw new InputError(
              `${where}: нужно от 2 до ${LETTERS.length} вариантов ответа.`,
            );
          const correct = question.correct;
          if (
            typeof correct !== "number" ||
            !Number.isInteger(correct) ||
            correct < 0 ||
            correct >= options.length
          )
            throw new InputError(`${where}: отметьте правильный ответ.`);
          return {
            text: required(question.text, `${where}: текст`),
            options: options.map((v, i) =>
              required(v, `${where}: вариант ${LETTERS[i]}`),
            ),
            correct,
          };
        }),
      };
    },
  );
  if (chapters.length === 0)
    throw new InputError("Добавьте хотя бы одну главу.");
  return {
    slug: slug(o.slug, title),
    title,
    organization: text(o.organization),
    durationMinutes: integer(o.durationMinutes, "Время, минут", 1, 600),
    published: o.published === true,
    chapters,
  };
}
