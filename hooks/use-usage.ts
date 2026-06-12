"use client";

import { useCallback, useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";

export type UsageState = {
  isAuthenticated: boolean;
  plan?: "Free Account";
  totalCredits: number;
  usedCredits: number;
  remainingCredits: number;
};

export function useUsage() {
  const { isLoaded, user } = useUser();
  const [usage, setUsage] = useState<UsageState | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUsage = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/usage", { cache: "no-store" });
      if (!response.ok) throw new Error("Unable to load usage");
      setUsage((await response.json()) as UsageState);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    void refreshUsage();
  }, [isLoaded, user?.id, refreshUsage]);

  return { usage, isLoading, refreshUsage };
}
