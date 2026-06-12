"use client";

import Link from "next/link";
import { SignInButton, SignUpButton, UserButton, useUser } from "@clerk/nextjs";
import { LayoutDashboard, LogIn } from "lucide-react";

export function HeaderAuthActions() {
  const { isLoaded, user } = useUser();

  if (!isLoaded) {
    return <div className="h-10 w-28 animate-pulse rounded-full bg-slate-100" aria-hidden="true" />;
  }

  if (!user) {
    return (
      <SignInButton mode="modal">
        <button className="inline-flex items-center gap-2 rounded-full bg-navy px-4 py-2 text-sm font-medium text-white transition hover:-translate-y-0.5 hover:bg-slate-900">
          <LogIn className="h-4 w-4" /> Login
        </button>
      </SignInButton>
    );
  }

  return (
    <>
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm transition hover:border-navy hover:bg-slate-50"
      >
        <LayoutDashboard className="h-4 w-4" /> Dashboard
      </Link>
      <UserButton />
    </>
  );
}

export function HeroAuthAction() {
  const { isLoaded, user } = useUser();

  if (!isLoaded) {
    return <div className="h-12 w-44 animate-pulse rounded-2xl bg-white/70" aria-hidden="true" />;
  }

  if (user) {
    return (
      <Link
        href="/dashboard"
        className="inline-flex items-center justify-center rounded-2xl border border-slate-200 bg-white px-5 py-3 font-medium transition hover:border-electric hover:text-electric"
      >
        My account
      </Link>
    );
  }

  return (
    <SignUpButton mode="modal">
      <button className="inline-flex items-center justify-center rounded-2xl border border-slate-200 bg-white px-5 py-3 font-medium transition hover:border-electric hover:text-electric">
        Create Free Account
      </button>
    </SignUpButton>
  );
}
