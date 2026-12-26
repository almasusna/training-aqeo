"use server";

import { createAttempt, finishAttempt } from "@/db/attempts";
import { findPublishedTest, toPublicTest } from "@/db/content";
import { PublicTest, TestAnswers, TestOutcome } from "@/types";

const clean = (v: unknown) =>
  typeof v === "string" ? v.trim().slice(0, 200) : "";

export async function startAttempt(
  slug: string,
  name: string,
  station: string,
): Promise<{ token: string; test: PublicTest } | null> {
  const test = findPublishedTest(clean(slug));
  const who = clean(name);
  const where = clean(station);
  if (!test || !who || !where) return null;
  return { token: createAttempt(test, who, where), test: toPublicTest(test) };
}

export async function submitAttempt(
  token: string,
  answers: TestAnswers,
): Promise<TestOutcome | null> {
  return typeof token === "string" ? finishAttempt(token, answers) : null;
}
