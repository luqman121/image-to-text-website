"use client";

import { Coins } from "lucide-react";
import { CreditDisplay } from "@/components/credit-display";
import { useUsage } from "@/hooks/use-usage";

export function DashboardSummary({ totalGenerations }: { totalGenerations: number }) {
  const { usage, isLoading } = useUsage();

  return (
    <div className="mb-8 grid gap-4 md:grid-cols-3">
      <div className="rounded-3xl bg-navy p-6 text-white shadow-glow">
        <div className="mb-2 flex items-center gap-2 text-sm text-white/70">
          <Coins className="h-4 w-4" /> Remaining credits
        </div>
        <CreditDisplay usage={usage} isLoading={isLoading} label="" dark />
      </div>
      <div className="rounded-3xl border border-slate-200 bg-white p-6">
        <div className="mb-2 text-sm text-slate-500">Total generations</div>
        <div className="text-4xl font-semibold">{totalGenerations}</div>
      </div>
      <div className="rounded-3xl border border-slate-200 bg-white p-6">
        <div className="mb-2 text-sm text-slate-500">Current plan</div>
        <div className="text-3xl font-semibold">{usage?.isAuthenticated ? usage.plan : "Loading..."}</div>
      </div>
    </div>
  );
}
