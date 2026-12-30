// Oddiy (individual) hisob ochadi - masalan, Google Play tekshiruvchisi uchun test hisobi.
// Saytdagi 8 belgi qoidasi bu yerda yo'q, shuning uchun faqat server egasi ishlatadi. Mavjud hisobga tegmaydi.
// Ishlatish: npx tsx prisma/create-user.ts <email>   (parol keyin so'raladi)
import { createInterface } from "node:readline/promises";
import { PrismaClient } from "@prisma/client";
import { loginSchema } from "@sinity/shared";
import bcrypt from "bcryptjs";

async function main() {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const password = await rl.question("Password: ");
  rl.close();
  const { email, password: pw } = loginSchema.parse({ email: process.argv[2], password });
  const user = await prisma.user.create({
    data: { email, passwordHash: await bcrypt.hash(pw, 10), name: "테스트", userType: "individual" },
  });
  console.log(`Created: ${user.email} (${user.userType}, ${user.status})`);
}

const prisma = new PrismaClient();
main()
  .catch((err) => {
    console.error(err.code === "P2002" ? "This email already exists - nothing changed" : err.issues ? "Invalid email or empty password" : err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
