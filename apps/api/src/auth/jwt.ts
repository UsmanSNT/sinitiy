import { randomBytes } from "node:crypto";
import jwt from "jsonwebtoken";

// Repo ochiq: kodda yoki .env.example da yozilgan qiymat bilan istalgan odam admin tokeni yasay oladi.
// Shuning uchun bunday (yoki yo'q) secret o'rniga tasodifiysi ishlatiladi: API ishlayveradi,
// lekin har restart'da hamma qayta login qiladi - .env ni to'g'rilash kerakligini log aytadi.
const PUBLISHED = ["dev-access-secret", "dev-refresh-secret", "change-me-access", "change-me-refresh"];

function loadSecret(name: string): string {
  const value = process.env[name] ?? "";
  if (value.length >= 16 && !PUBLISHED.includes(value)) return value;
  console.warn(`[auth] ${name} yo'q, qisqa yoki namunadagi qiymat - vaqtinchalik secret ishlatildi. .env ga: openssl rand -base64 48`);
  return randomBytes(48).toString("base64");
}

const ACCESS_SECRET = loadSecret("JWT_ACCESS_SECRET");
const REFRESH_SECRET = loadSecret("JWT_REFRESH_SECRET");

export interface JwtPayload {
  userId: string;
  userType: "individual" | "organization" | "admin";
}

export function signAccessToken(payload: JwtPayload) {
  return jwt.sign(payload, ACCESS_SECRET, { algorithm: "HS256", expiresIn: "1h" });
}

export function signRefreshToken(payload: JwtPayload) {
  return jwt.sign(payload, REFRESH_SECRET, { algorithm: "HS256", expiresIn: "30d" });
}

export function verifyAccessToken(token: string): JwtPayload {
  return jwt.verify(token, ACCESS_SECRET, { algorithms: ["HS256"] }) as JwtPayload;
}

export function verifyRefreshToken(token: string): JwtPayload {
  return jwt.verify(token, REFRESH_SECRET, { algorithms: ["HS256"] }) as JwtPayload;
}
