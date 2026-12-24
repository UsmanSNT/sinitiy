import { isIP } from "node:net";
import { NextFunction, Request, Response } from "express";

interface Entry {
  count: number;
  resetAt: number;
}

// Xotirada saqlash yetarli: PM2 bitta nusxani ishlatadi.
const hits = new Map<string, Entry>();
const MAX_KEYS = 50_000;

function current(key: string, windowMs: number): Entry {
  const now = Date.now();
  if (hits.size > MAX_KEYS) {
    for (const [k, e] of hits) if (e.resetAt <= now) hits.delete(k);
    if (hits.size > MAX_KEYS) hits.clear();
  }
  let entry = hits.get(key);
  if (!entry || entry.resetAt <= now) {
    entry = { count: 0, resetAt: now + windowMs };
    hits.set(key, entry);
  }
  return entry;
}

/** Urinishni hisobga oladi; limitdan oshsa false. */
export function hit(key: string, max: number, windowMs: number): boolean {
  const entry = current(key, windowMs);
  entry.count += 1;
  return entry.count <= max;
}

export function isBlocked(key: string, max: number): boolean {
  const entry = hits.get(key);
  return Boolean(entry && entry.resetAt > Date.now() && entry.count >= max);
}

export function reset(key: string) {
  hits.delete(key);
}

/**
 * Mijoz manzili. nginx X-Forwarded-For yubormasa hamma so'rov 127.0.0.1 dan kelgandek
 * ko'rinadi - bunda null qaytadi, aks holda bitta limit hammani birga bloklab qo'yardi.
 */
export function clientIp(req: Request): string | null {
  const ip = (req.ip ?? "").replace(/^::ffff:/, "");
  if (!isIP(ip) || ip === "::1" || ip.startsWith("127.")) return null;
  // Bitta IPv6 mijozga odatda butun /64 beriladi.
  return ip.includes(":") ? ip.split(":").slice(0, 4).join(":") : ip;
}

export function tooMany(res: Response) {
  return res.status(429).json({ message: "요청이 너무 많습니다. 잠시 후 다시 시도해주세요" });
}

export function limitByIp(name: string, max: number, windowMs: number) {
  return (req: Request<Record<string, string>>, res: Response, next: NextFunction) => {
    const ip = clientIp(req);
    if (ip && !hit(`${name}|${ip}`, max, windowMs)) return tooMany(res);
    next();
  };
}
