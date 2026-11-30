import { PrismaClient } from "@prisma/client";
import { getEnv } from "@/lib/env";

// Lưu instance vào globalThis để tránh tạo nhiều kết nối khi Next.js hot reload ở môi trường dev
const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

/**
 * Trả về PrismaClient dạng singleton dùng chung phía server.
 */
export function getPrisma(): PrismaClient {
  if (!globalForPrisma.prisma) {
    const { DATABASE_URL } = getEnv();
    globalForPrisma.prisma = new PrismaClient({
      datasources: {
        db: {
          url: DATABASE_URL,
        },
      },
    });
  }
  return globalForPrisma.prisma;
}
