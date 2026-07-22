import { createHash } from "crypto";
import { prisma } from "@/lib/prisma";

const DAILY_LIMIT_PER_IP = Number(process.env.DAILY_LIMIT_PER_IP ?? 10);
const DAILY_LIMIT_GLOBAL = Number(process.env.DAILY_LIMIT_GLOBAL ?? 200);

function hashIp(ip: string): string {
  return createHash("sha256").update(ip).digest("hex");
}

function todayBucket(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getClientIp(headers: Headers): string {
  const forwardedFor = headers.get("x-forwarded-for");
  if (forwardedFor) {
    return forwardedFor.split(",")[0]!.trim();
  }
  return headers.get("x-real-ip") ?? "unknown";
}

export type RateLimitResult =
  | { allowed: true }
  | { allowed: false; reason: "ip" | "global" };

export async function checkAndConsumeRateLimit(ip: string): Promise<RateLimitResult> {
  const ipHash = hashIp(ip);
  const date = todayBucket();

  const globalCount = await prisma.generationLimit.aggregate({
    where: { date },
    _sum: { count: true },
  });
  if ((globalCount._sum.count ?? 0) >= DAILY_LIMIT_GLOBAL) {
    return { allowed: false, reason: "global" };
  }

  const existing = await prisma.generationLimit.findUnique({
    where: { ipHash_date: { ipHash, date } },
  });
  if (existing && existing.count >= DAILY_LIMIT_PER_IP) {
    return { allowed: false, reason: "ip" };
  }

  await prisma.generationLimit.upsert({
    where: { ipHash_date: { ipHash, date } },
    create: { ipHash, date, count: 1 },
    update: { count: { increment: 1 } },
  });

  return { allowed: true };
}
