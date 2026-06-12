import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getUserUsage } from "@/lib/usage";
import { syncCurrentUser } from "@/lib/user";

export async function GET() {
  try {
    const { userId: clerkUserId } = await auth();
    if (!clerkUserId) {
      return NextResponse.json({
        isAuthenticated: false,
        totalCredits: 0,
        usedCredits: 0,
        remainingCredits: 0,
      });
    }

    const user = await syncCurrentUser();
    const usage = await getUserUsage(user!.id);

    return NextResponse.json({
      isAuthenticated: true,
      plan: "Free Account",
      ...usage,
    });
  } catch (error) {
    console.error("[Usage API] failed", error);
    return NextResponse.json({ error: "Unable to load usage." }, { status: 500 });
  }
}
