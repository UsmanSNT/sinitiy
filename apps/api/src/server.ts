import "dotenv/config";
import express from "express";
import cors from "cors";
import { Prisma } from "@prisma/client";
import { authRouter } from "./routes/auth";
import { meRouter } from "./routes/me";
import { categoriesRouter } from "./routes/categories";
import { postsRouter } from "./routes/posts";
import { commentsRouter } from "./routes/comments";
import { likesRouter } from "./routes/likes";
import { reportsRouter } from "./routes/reports";
import { listingsRouter } from "./routes/listings";
import { listingCommentsRouter } from "./routes/listingComments";
import { adRequestsRouter } from "./routes/adRequests";
import { notificationsRouter } from "./routes/notifications";
import { partnersRouter } from "./routes/partners";
import { adminRouter } from "./routes/admin";
import { feedRouter } from "./routes/feed";
import { uploadsRouter } from "./routes/uploads";
import { inquiriesRouter } from "./routes/inquiries";

const app = express();
app.disable("x-powered-by");
// nginx shu serverda: X-Forwarded-For faqat localhost'dan kelsa ishonchli.
app.set("trust proxy", "loopback");
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  next();
});

app.use(cors({ origin: process.env.CORS_ORIGIN ?? "http://localhost:3000", credentials: true }));
// Global express.json() (100kb) dan OLDIN ulanadi: uploads o'zining kengaytirilgan limitini ishlatadi.
app.use("/api/uploads", uploadsRouter);
app.use(express.json());
// Express 5 da body yuborilmasa req.body undefined bo'ladi.
app.use((req, _res, next) => {
  if (typeof req.body !== "object" || req.body === null) req.body = {};
  next();
});

app.get("/health", (_req, res) => res.json({ ok: true }));

app.use("/api/auth", authRouter);
app.use("/api/me", meRouter);
app.use("/api/categories", categoriesRouter);
app.use("/api/posts", postsRouter);
app.use("/api/comments", commentsRouter);
app.use("/api/likes", likesRouter);
app.use("/api/reports", reportsRouter);
app.use("/api/listings", listingsRouter);
app.use("/api/listing-comments", listingCommentsRouter);
app.use("/api/ad-requests", adRequestsRouter);
app.use("/api/notifications", notificationsRouter);
app.use("/api/partners", partnersRouter);
app.use("/api/admin", adminRouter);
app.use("/api/feed", feedRouter);
app.use("/api/inquiries", inquiriesRouter);

app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (err?.type === "entity.too.large") {
    return res.status(413).json({ message: "요청 크기가 너무 큽니다. 5MB 이하의 이미지를 사용해주세요" });
  }
  // Buzuq JSON, noto'g'ri URL va h.k. - mijoz xatosi.
  if (err?.status >= 400 && err?.status < 500) return res.status(err.status).json({ message: "잘못된 요청입니다" });
  if (err instanceof Prisma.PrismaClientValidationError) return res.status(400).json({ message: "잘못된 요청입니다" });
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2025") return res.status(404).json({ message: "찾을 수 없습니다" });
    if (err.code === "P2002") return res.status(409).json({ message: "이미 존재합니다" });
    if (err.code === "P2003") return res.status(400).json({ message: "잘못된 요청입니다" });
  }
  console.error(err);
  res.status(500).json({ message: "서버 오류가 발생했습니다" });
});

const port = Number(process.env.PORT) || 4000;
// Tashqaridan faqat nginx orqali kiriladi. Telefondan (LAN) test qilish uchun: HOST=0.0.0.0
const host = process.env.HOST || "127.0.0.1";
app.listen(port, host, (err?: Error) => {
  // Express 5 port band bo'lsa xatoni shu yerga beradi.
  if (err) throw err;
  console.log(`Sinity API http://localhost:${port} portida ishga tushdi`);
});
