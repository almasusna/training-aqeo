import { TestQuestion } from "@/types";

// Latin or Cyrillic, including Cyrillic "С". Lowercase only with ")", to keep "г. Астана".
const OPTION_LETTER = /^(?:[A-FА-ЕС]\s*[.)]|[a-fа-ес]\s*\))\s*/;

/**
 * Reads questions pasted as text. Blocks are separated by blank lines: the first
 * line is the question, the others are options, the correct one starts with "*".
 * Numbering ("1.") and option letters ("А)") are removed.
 */
export function importQuestions(
  source: string,
): { questions: TestQuestion[] } | { error: string } {
  const blocks = source
    .replace(/\r/g, "")
    .split(/\n\s*\n/)
    .map((b) =>
      b
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean),
    )
    .filter((b) => b.length > 0);
  if (blocks.length === 0) return { error: "Вставьте текст с вопросами." };

  const questions: TestQuestion[] = [];
  for (const [i, [first, ...rest]] of blocks.entries()) {
    const marked = rest.flatMap((l, n) => (l.startsWith("*") ? [n] : []));
    const name = `Вопрос ${i + 1} («${first.slice(0, 40)}»)`;
    if (rest.length < 2 || rest.length > 6)
      return { error: `${name}: нужно от 2 до 6 вариантов ответа.` };
    if (marked.length !== 1)
      return { error: `${name}: отметьте звёздочкой * один правильный ответ.` };
    questions.push({
      text: first.replace(/^\d+\s*[.)]\s*/, ""),
      options: rest.map((l) =>
        l.replace(/^\*\s*/, "").replace(OPTION_LETTER, ""),
      ),
      correct: marked[0],
    });
  }
  return { questions };
}
