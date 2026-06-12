import { Coins, Palette, UploadCloud } from "lucide-react";
import { Header } from "@/components/header";
import { StyleGenerator } from "@/components/style-generator";
import { HeroAuthAction } from "@/components/auth-actions";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-hero-radial">
      <Header />
      <section className="mx-auto grid w-full max-w-7xl items-center gap-10 px-4 pb-16 pt-6 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8 lg:pt-12">
        <div>
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-4 py-2 text-sm text-electric shadow-sm">
            <Palette className="h-4 w-4" /> Premium AI image styling
          </div>
          <h1 className="max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
            Turn any photo into a polished AI style in seconds.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
            Upload once, choose a look, and generate cinematic, anime, cartoon, avatar, or professional portrait versions with a clean workflow built for conversion.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <a
              href="#generator"
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-navy px-5 py-3 font-medium text-white transition hover:-translate-y-0.5 hover:bg-slate-900"
            >
              <UploadCloud className="h-4 w-4" /> Upload image
            </a>
            <HeroAuthAction />
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <div className="glass rounded-3xl p-4">
              <div className="mb-2 flex items-center gap-2 text-sm text-slate-500">
                <Coins className="h-4 w-4" /> Usage limits
              </div>
              <div className="space-y-1 text-lg font-semibold">
                <div>Sign in to get 3 free credits</div>
              </div>
              <p className="mt-2 text-sm text-slate-500">Create an account to upload and generate styled images.</p>
            </div>
            <div className="glass rounded-3xl p-4">
              <div className="mb-2 flex items-center gap-2 text-sm text-slate-500">
                <Palette className="h-4 w-4" /> Styles
              </div>
              <div className="text-2xl font-semibold">5 curated looks</div>
              <p className="mt-1 text-sm text-slate-500">Designed for fast, confident selection.</p>
            </div>
          </div>
        </div>

        <div id="generator">
          <StyleGenerator />
        </div>
      </section>
    </main>
  );
}
