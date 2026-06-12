import { FREE_ACCOUNT_LIMIT } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

export async function getUserUsage(userId: string) {
  const usedCredits = await prisma.generation.count({
    where: { userId },
  });

  return {
    totalCredits: FREE_ACCOUNT_LIMIT,
    usedCredits,
    remainingCredits: Math.max(FREE_ACCOUNT_LIMIT - usedCredits, 0),
  };
}
