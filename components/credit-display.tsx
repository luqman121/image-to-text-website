"use client";

import type { UsageState } from "@/hooks/use-usage";

type CreditDisplayProps = {
  usage: UsageState | null;
  isLoading: boolean;
  label?: string;
  dark?: boolean;
};

export function formatRemainingCredits(remainingCredits: number) {
  return `${remainingCredits} ${remainingCredits === 1 ? "credit" : "credits"} left`;
}

export function CreditDisplay({ usage, isLoading, label = "Remaining credits", dark = false }: CreditDisplayProps) {
  return (
    <div className={dark ? "text-white" : ""}>
      <div className={`mb-2 text-sm ${dark ? "text-white/70" : "text-slate-500"}`}>{label}</div>
      <div className={dark ? "text-4xl font-semibold" : "font-semibold"}>
        {isLoading || !usage ? "Loading..." : formatRemainingCredits(usage.remainingCredits)}
      </div>
    </div>
  );
}
