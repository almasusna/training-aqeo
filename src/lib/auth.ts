import "server-only";
import {
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "@/db";

const COOKIE = "admin_session";
const SESSION_MS = 7 * 24 * 60 * 60 * 1000;
const MIN_PASSWORD_LENGTH = 12;
const MAX_FAILURES_PER_MINUTE = 10;

const sha256 = (s: string) => createHash("sha256").update(s).digest();
const same = (a: string, b: string) => timingSafeEqual(sha256(a), sha256(b));

function credentials() {
  const password = process.env.ADMIN_PASSWORD ?? "";
  if (password.length < MIN_PASSWORD_LENGTH) return null;
  return { login: process.env.ADMIN_LOGIN || "admin", password };
}

/** Keyed with the password, so changing it signs every session out. */
const hashToken = (token: string, password: string) =>
  createHmac("sha256", password).update(token).digest("hex");

let failures: number[] = [];

export async function signIn(
  login: string,
  password: string,
): Promise<string | null> {
  const admin = credentials();
  if (!admin) {
    console.error(
      `Admin sign-in is off: set ADMIN_PASSWORD (at least ${MIN_PASSWORD_LENGTH} characters).`,
    );
    return "Вход не настроен. Задайте ADMIN_PASSWORD на сервере.";
  }
  const now = Date.now();
  failures = failures.filter((t) => t > now - 60_000);
  if (failures.length >= MAX_FAILURES_PER_MINUTE)
    return "Слишком много попыток. Подождите минуту.";

  const loginOk = same(login, admin.login);
  const passwordOk = same(password, admin.password);
  if (!loginOk || !passwordOk) {
    failures.push(now);
    return "Неверный логин или пароль.";
  }

  const token = randomBytes(32).toString("base64url");
  const db = getDb();
  db.prepare("DELETE FROM sessions WHERE expires_at < ?").run(now);
  db.prepare("INSERT INTO sessions (token_hash, expires_at) VALUES (?, ?)").run(
    hashToken(token, admin.password),
    now + SESSION_MS,
  );
  const proto = (await headers()).get("x-forwarded-proto");
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: proto?.split(",")[0].trim() === "https",
    path: "/",
    maxAge: SESSION_MS / 1000,
  });
  return null;
}

export async function isAdmin(): Promise<boolean> {
  const token = (await cookies()).get(COOKIE)?.value;
  const admin = credentials();
  if (!token || !admin) return false;
  return (
    getDb()
      .prepare("SELECT 1 FROM sessions WHERE token_hash = ? AND expires_at > ?")
      .get(hashToken(token, admin.password), Date.now()) !== undefined
  );
}

/** Must be called by every admin page and every admin action. */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect("/admin/login");
}

export async function signOut(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  const admin = credentials();
  if (token && admin)
    getDb()
      .prepare("DELETE FROM sessions WHERE token_hash = ?")
      .run(hashToken(token, admin.password));
  jar.delete(COOKIE);
}
