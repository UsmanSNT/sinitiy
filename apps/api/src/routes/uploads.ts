import { Router, static as serveStatic } from "express";
import express from "express";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { requireAuth } from "../auth/middleware";
import { hit, tooMany } from "../lib/rateLimit";

export const uploadsRouter = Router();

// Fayllar git'ga kirmaydi (.gitignore) va deploy'dagi `git reset --hard` ularga tegmaydi.
export const UPLOAD_DIR = path.join(__dirname, "..", "..", "uploads");
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const MAX_BYTES = 5 * 1024 * 1024;
const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

// Fayl turi mijoz yozganiga emas, faylning birinchi baytlariga qarab aniqlanadi.
function detectType(b: Buffer): string | undefined {
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP") return "image/webp";
  return undefined;
}

// Yuklangan rasmlarni /api/uploads/<fayl> orqali beradi (nginx /api/ ni shu ilovaga yo'naltiradi).
uploadsRouter.use(serveStatic(UPLOAD_DIR, { maxAge: "7d", index: false }));

// Mobil va web bir xil ishlashi uchun multipart o'rniga base64 JSON qabul qilinadi.
// 5MB rasm base64'da ~6.7MB bo'ladi, shuning uchun faqat shu route'da limit kengaytirilgan.
uploadsRouter.post("/", requireAuth, express.json({ limit: "8mb" }), async (req, res) => {
  if (!hit(`upload|${req.auth!.userId}`, 60, 60 * 60_000)) return tooMany(res);
  const { data } = (req.body ?? {}) as { data?: unknown };
  if (typeof data !== "string") {
    return res.status(400).json({ message: "JPG, PNG, WEBP 이미지만 업로드할 수 있습니다" });
  }

  const buffer = Buffer.from(data, "base64");
  if (buffer.length === 0) return res.status(400).json({ message: "잘못된 요청입니다" });
  if (buffer.length > MAX_BYTES) return res.status(413).json({ message: "이미지는 5MB 이하만 업로드할 수 있습니다" });

  const ext = EXTENSIONS[detectType(buffer) ?? ""];
  if (!ext) return res.status(400).json({ message: "JPG, PNG, WEBP 이미지만 업로드할 수 있습니다" });

  const filename = `${crypto.randomUUID()}.${ext}`;
  await fs.promises.writeFile(path.join(UPLOAD_DIR, filename), buffer);
  return res.status(201).json({ path: `/api/uploads/${filename}` });
});
