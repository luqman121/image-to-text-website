import { currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

export async function syncCurrentUser() {
  const clerkUser = await currentUser();
  if (!clerkUser) return null;

  const email = clerkUser.emailAddresses[0]?.emailAddress ?? "unknown@example.com";

  return prisma.user.upsert({
    where: { clerkUserId: clerkUser.id },
    update: { email },
    create: { clerkUserId: clerkUser.id, email },
  });
}
