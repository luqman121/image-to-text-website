import Image from "next/image";
import { auth } from "@clerk/nextjs/server";
import { Header } from "@/components/header";
import { prisma } from "@/lib/prisma";
import { syncCurrentUser } from "@/lib/user";
import { formatDashboardDate } from "@/lib/date";
import { DownloadButton } from "@/components/download-button";
import { DashboardSummary } from "@/components/dashboard-summary";

export default async function DashboardPage() {
  const { userId } = await auth();
  const user = await syncCurrentUser();
  const generations = await prisma.generation.findMany({
    where: { userId: user!.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="min-h-screen bg-slate-50">
      <Header />
      <section className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <DashboardSummary totalGenerations={generations.length} />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {generations.map((generation) => (
            <article key={generation.id} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
              <Image
                src={generation.generatedImageUrl}
                alt={generation.style}
                width={800}
                height={800}
                className="aspect-square w-full object-cover"
              />
              <div className="p-4">
                <div className="font-medium">{generation.style}</div>
                <div className="mt-1 text-sm text-slate-500">{formatDashboardDate(generation.createdAt)}</div>
                <div className="mt-4">
                  <DownloadButton
                    url={generation.generatedImageUrl}
                    filename={`image-style-ai-${generation.style.toLowerCase().replace(/\s+/g, "-")}-${generation.id}.png`}
                  />
                </div>
              </div>
            </article>
          ))}
        </div>

        {generations.length === 0 && (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
            Your generated images will appear here.
          </div>
        )}
      </section>
    </main>
  );
}
