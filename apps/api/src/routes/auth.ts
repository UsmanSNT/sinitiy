import { Router } from "express";
import bcrypt from "bcryptjs";
import { signupSchema, loginSchema } from "@sinity/shared";
import { prisma } from "../prisma";
import { signAccessToken, signRefreshToken } from "../auth/jwt";

export const authRouter = Router();

authRouter.post("/signup", async (req, res) => {
  const parsed = signupSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "잘못된 요청입니다", errors: parsed.error.flatten() });
  }
  const input = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    return res.status(409).json({ message: "이미 등록된 이메일입니다" });
  }

  if (input.userType === "organization") {
    const existingOrg = await prisma.organizationProfile.findUnique({
      where: { businessNumber: input.businessNumber },
    });
    if (existingOrg) {
      return res.status(409).json({ message: "이미 등록된 사업자번호입니다" });
    }
  }

  const passwordHash = await bcrypt.hash(input.password, 10);

  const user = await prisma.user.create({
    data: {
      email: input.email,
      passwordHash,
      name: input.name,
      phone: input.phone,
      userType: input.userType,
      ...(input.userType === "organization"
        ? {
            organizationProfile: {
              create: {
                businessNumber: input.businessNumber,
                orgName: input.orgName,
                address: input.address,
                homepage: input.homepage || null,
              },
            },
          }
        : {}),
    },
    include: { organizationProfile: true },
  });

  const payload = { userId: user.id, userType: user.userType };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  return res.status(201).json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      phone: user.phone,
      userType: user.userType,
      status: user.status,
      createdAt: user.createdAt,
      organizationProfile: user.organizationProfile,
    },
    accessToken,
    refreshToken,
  });
});

// Parolni taxmin qilishga qarshi: bitta email uchun 15 daqiqada 10 ta urinish, muvaffaqiyatli kirish hisobni tozalaydi.
// shortcut: xotirada va faqat email bo'yicha (nginx IP'ni uzatishi tasdiqlanmagan), API bir nechta jarayonda ishlasa umumiy omborga o'tkazish kerak.
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 10;
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function takeLoginAttempt(email: string) {
  const now = Date.now();
  if (loginAttempts.size > 10000) {
    for (const [key, value] of loginAttempts) if (value.resetAt <= now) loginAttempts.delete(key);
  }
  let entry = loginAttempts.get(email);
  if (!entry || entry.resetAt <= now) {
    entry = { count: 0, resetAt: now + LOGIN_WINDOW_MS };
    loginAttempts.set(email, entry);
  }
  entry.count += 1;
  return entry.count <= LOGIN_MAX_ATTEMPTS;
}

authRouter.post("/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "잘못된 요청입니다" });
  }
  const { email, password } = parsed.data;

  // Parol tekshirilishidan OLDIN sanaladi - parallel so'rovlar limitni chetlab o'tmasligi uchun.
  if (!takeLoginAttempt(email)) {
    return res.status(429).json({ message: "로그인 시도가 너무 많습니다. 15분 후 다시 시도해주세요" });
  }

  const user = await prisma.user.findUnique({
    where: { email },
    include: { organizationProfile: true },
  });
  if (!user) {
    return res.status(401).json({ message: "이메일 또는 비밀번호가 올바르지 않습니다" });
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return res.status(401).json({ message: "이메일 또는 비밀번호가 올바르지 않습니다" });
  }

  loginAttempts.delete(email);

  if (user.status === "suspended") {
    return res.status(403).json({ message: "계정이 정지되었습니다" });
  }

  const payload = { userId: user.id, userType: user.userType };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  return res.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      phone: user.phone,
      userType: user.userType,
      status: user.status,
      createdAt: user.createdAt,
      organizationProfile: user.organizationProfile,
    },
    accessToken,
    refreshToken,
  });
});
