import { Router } from "express";
import { createPostSchema } from "@sinity/shared";
import { prisma } from "../prisma";
import { optionalAuth, requireAuth } from "../auth/middleware";
import type { JwtPayload } from "../auth/jwt";
import { sendPush } from "../push";

export const postsRouter = Router();

export const postInclude = {
  author: true,
  category: true,
  _count: { select: { likes: true, comments: true, reports: true } },
} as const;

export function serializePost(post: any) {
  return {
    id: post.id,
    authorId: post.authorId,
    authorName: post.author?.name,
    categoryId: post.categoryId,
    categoryName: post.category?.name,
    title: post.title,
    content: post.content,
    images: post.images,
    region: post.region,
    likeCount: post._count?.likes ?? 0,
    commentCount: post._count?.comments ?? 0,
    reportCount: post._count?.reports ?? 0,
    status: post.status,
    createdAt: post.createdAt,
  };
}

// Yashirilgan postni faqat muallif va admin ko'radi, o'chirilganini hech kim. Izoh va like'lar ham shu qoidaga bo'ysunadi.
export function canSeePost(post: { status: string; authorId: string } | null, auth?: JwtPayload) {
  if (!post || post.status === "deleted") return false;
  return post.status === "visible" || auth?.userType === "admin" || auth?.userId === post.authorId;
}

postsRouter.get("/", async (req, res) => {
  const { categoryId, page = "1", pageSize = "20" } = req.query as Record<string, string>;
  const take = Math.min(Number(pageSize) || 20, 50);
  const skip = (Math.max(Number(page) || 1, 1) - 1) * take;

  const where = {
    status: "visible" as const,
    ...(categoryId ? { categoryId } : {}),
  };

  const [items, total] = await Promise.all([
    prisma.post.findMany({
      where,
      include: postInclude,
      orderBy: { createdAt: "desc" },
      take,
      skip,
    }),
    prisma.post.count({ where }),
  ]);

  return res.json({
    items: items.map(serializePost),
    total,
    page: Number(page) || 1,
    pageSize: take,
  });
});

postsRouter.get("/:id", optionalAuth, async (req, res) => {
  const post = await prisma.post.findUnique({
    where: { id: req.params.id },
    include: postInclude,
  });
  if (!canSeePost(post, req.auth)) return res.status(404).json({ message: "찾을 수 없습니다" });
  return res.json(serializePost(post));
});

postsRouter.post("/", requireAuth, async (req, res) => {
  const parsed = createPostSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "잘못된 요청입니다" });

  const post = await prisma.post.create({
    data: {
      authorId: req.auth!.userId,
      categoryId: parsed.data.categoryId,
      title: parsed.data.title,
      content: parsed.data.content,
      images: parsed.data.images,
      region: parsed.data.region || null,
    },
    include: postInclude,
  });

  // Admin yozgan post - 공지: hamma qurilmalarga (sozlamasi yoqilganlarga) yuboriladi.
  if (req.auth!.userType === "admin") {
    void sendPush("all", "notice", { title: "시니티 공지", body: post.title, data: { postId: post.id } });
  }

  return res.status(201).json(serializePost(post));
});

postsRouter.put("/:id", requireAuth, async (req, res) => {
  const post = await prisma.post.findUnique({ where: { id: req.params.id } });
  if (!post) return res.status(404).json({ message: "찾을 수 없습니다" });
  if (post.authorId !== req.auth!.userId && req.auth!.userType !== "admin") {
    return res.status(403).json({ message: "권한이 없습니다" });
  }

  const parsed = createPostSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "잘못된 요청입니다" });

  const { region, ...rest } = parsed.data;
  const updated = await prisma.post.update({
    where: { id: req.params.id },
    data: { ...rest, ...(region !== undefined ? { region: region || null } : {}) },
    include: postInclude,
  });

  return res.json(serializePost(updated));
});

postsRouter.delete("/:id", requireAuth, async (req, res) => {
  const post = await prisma.post.findUnique({ where: { id: req.params.id } });
  if (!post) return res.status(404).json({ message: "찾을 수 없습니다" });
  if (post.authorId !== req.auth!.userId && req.auth!.userType !== "admin") {
    return res.status(403).json({ message: "권한이 없습니다" });
  }

  await prisma.post.update({ where: { id: req.params.id }, data: { status: "deleted" } });
  return res.status(204).send();
});
