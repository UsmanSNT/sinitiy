import { Router } from "express";
import { siteInfoSchema } from "@sinity/shared";
import { prisma } from "../prisma";
import { requireAuth, requireRole } from "../auth/middleware";

export const siteInfoRouter = Router();

// admin_settings jadvalidan faqat shu kalitlar ommaga chiqadi.
const KEYS = Object.keys(siteInfoSchema.shape);

siteInfoRouter.get("/", async (_req, res) => {
  const rows = await prisma.adminSetting.findMany({ where: { key: { in: KEYS } } });
  const saved = new Map(rows.map((r) => [r.key, r.value]));
  return res.json(Object.fromEntries(KEYS.map((key) => [key, saved.get(key) ?? ""])));
});

siteInfoRouter.put("/", requireAuth, requireRole("admin"), async (req, res) => {
  const parsed = siteInfoSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "입력 내용을 확인해주세요" });
  await prisma.$transaction(
    Object.entries(parsed.data).map(([key, value]) =>
      prisma.adminSetting.upsert({ where: { key }, update: { value }, create: { key, value } })
    )
  );
  return res.json(parsed.data);
});
