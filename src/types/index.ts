export type Locale = "ru" | "kz" | "en";

export interface Course {
  id: string;
  slug: string;
  /** Id of a CategoryInfo. */
  category: string;
  title: Record<Locale, string>;
  shortDescription: Record<Locale, string>;
  duration: string;
  format: string;
  price?: string;
  groupSize?: string;
  certificate: boolean;
  targetAudience?: Record<Locale, string>;
  goals?: Record<Locale, string[]>;
  program: Record<Locale, string[]>;
  results?: Record<Locale, string[]>;
}

export interface CategoryInfo {
  id: string;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
  icon: string;
}

export interface Instructor {
  id: string;
  name: Record<Locale, string>;
  position: Record<Locale, string>;
  age?: number;
  education: Record<Locale, string>;
  achievements: Record<Locale, string[]>;
  photo?: string;
}

export interface Translations {
  nav: {
    home: string;
    about: string;
    courses: string;
    team: string;
    services: string;
    contacts: string;
    testing: string;
  };
  hero: {
    title: string;
    subtitle: string;
    cta: string;
    ctaSecondary: string;
  };
  about: {
    title: string;
    description: string;
    advantages: { title: string; description: string }[];
  };
  courses: {
    title: string;
    viewAll: string;
    duration: string;
    format: string;
    price: string;
    certificate: string;
    program: string;
    results: string;
    enroll: string;
    group: string;
    audience: string;
    goals: string;
    allCourses: string;
    categories: string;
  };
  team: {
    title: string;
    subtitle: string;
    education: string;
    achievements: string;
  };
  services: {
    title: string;
    subtitle: string;
  };
  contacts: {
    title: string;
    subtitle: string;
    form: {
      name: string;
      email: string;
      phone: string;
      company: string;
      message: string;
      submit: string;
    };
    address: string;
    phone: string;
    email: string;
  };
  footer: {
    description: string;
    navigation: string;
    contactInfo: string;
    rights: string;
  };
}

export interface TestQuestion {
  text: string;
  options: string[];
  /** Zero-based index into `options`. */
  correct: number;
}

export interface TestChapter {
  title: string;
  questions: TestQuestion[];
}

export interface Test {
  slug: string;
  title: string;
  organization: string;
  durationMinutes: number;
  chapters: TestChapter[];
}

/** A test as sent to the person taking it: without the answer key. */
export interface PublicTest extends Omit<Test, "chapters"> {
  chapters: {
    title: string;
    questions: Omit<TestQuestion, "correct">[];
  }[];
}

/** answers[chapter][question] = chosen option index, or null. */
export type TestAnswers = (number | null)[][];

export interface TestOutcome {
  /** The test exactly as it was when the attempt started. */
  test: Test;
  name: string;
  station: string;
  answers: TestAnswers;
  startedAt: number;
  finishedAt: number;
  correct: number;
  total: number;
}
