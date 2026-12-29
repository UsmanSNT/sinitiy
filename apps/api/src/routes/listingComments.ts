import { Router } from "express";
import { createListingCommentSchema } from "@sinity/shared";
import { prisma } from "../prisma";
import { requireAuth } from "../auth/middleware";
import { windowWhere } from "../lib/window";

export const listingCommentsRouter = Router();

function serialize(comment: { id: string; listingId: string; authorId: string; content: string; createdAt: Date; author: { name: string } }) {
  return {
    id: comment.id,
    listingId: comment.listingId,
    authorId: comment.authorId,
    authorName: comment.author.name,
    content: comment.content,
    createdAt: comment.createdAt,
  };
}

// listings.ts GET /:id bilan bir xil qoida: izohlar faqat hozir ko'rinib turgan e'londa.
function findLiveListing(id: string) {
  return prisma.listing.findFirst({ where: { id, status: "active", ...windowWhere("publishStart", "publishEnd") } });
}

listingCommentsRouter.get("/listing/:listingId", async (req, res) => {
  if (!(await findLiveListing(req.params.listingId))) return res.status(404).json({ message: "찾을 수 없습니다" });
  const comments = await prisma.listingComment.findMany({
    where: { listingId: req.params.listingId },
    include: { author: true },
    orderBy: { createdAt: "asc" },
  });
  return res.json(comments.map(serialize));
});

// Faqat ro'yxatdan o'tganlar yozadi.
listingCommentsRouter.post("/", requireAuth, async (req, res) => {
  const parsed = createListingCommentSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "잘못된 요청입니다" });

  if (!(await findLiveListing(parsed.data.listingId))) return res.status(404).json({ message: "찾을 수 없습니다" });

  const comment = await prisma.listingComment.create({
    data: { listingId: parsed.data.listingId, authorId: req.auth!.userId, content: parsed.data.content },
    include: { author: true },
  });
  return res.status(201).json(serialize(comment));
});

listingCommentsRouter.delete("/:id", requireAuth, async (req, res) => {
  const comment = await prisma.listingComment.findUnique({ where: { id: req.params.id } });
  if (!comment) return res.status(404).json({ message: "찾을 수 없습니다" });
  if (comment.authorId !== req.auth!.userId && req.auth!.userType !== "admin") {
    return res.status(403).json({ message: "권한이 없습니다" });
  }
  await prisma.listingComment.delete({ where: { id: req.params.id } });
  return res.status(204).send();
});
