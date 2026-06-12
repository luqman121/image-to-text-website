import Link from "next/link";
import { Sparkles } from "lucide-react";
import { HeaderAuthActions } from "@/components/auth-actions";

export function Header() {
  return (
    <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-6 sm:px-6 lg:px-8">
      <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
        <span className="rounded-2xl bg-navy p-2 text-white">
          <Sparkles className="h-4 w-4" />
        </span>
        <span>Image Style AI</span>
      </Link>
      <div className="flex items-center gap-3">
        <HeaderAuthActions />
      </div>
    </header>
  );
}
