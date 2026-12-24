// Manfiy pageSize Prisma'da "oxiridan N ta" degani - cheklanmasa butun jadval qaytib ketadi.
export function parsePage(page: unknown, pageSize: unknown) {
  const take = Math.min(Math.max(Math.trunc(Number(pageSize)) || 20, 1), 50);
  const current = Math.min(Math.max(Math.trunc(Number(page)) || 1, 1), 100_000);
  return { take, skip: (current - 1) * take };
}
