"use client";

import Image from "next/image";
import { DragEvent, useMemo, useState } from "react";
import { ImagePlus, Sparkles, Wand2 } from "lucide-react";
import { SignInButton, useUser } from "@clerk/nextjs";
import { STYLE_OPTIONS, type StyleOption } from "@/lib/constants";
import { DownloadButton } from "@/components/download-button";
import { CreditDisplay } from "@/components/credit-display";
import { useUsage } from "@/hooks/use-usage";

const ACCEPTED_IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/webp", "image/heic"]);

export function StyleGenerator() {
  const [file, setFile] = useState<File | null>(null);
  const [style, setStyle] = useState<StyleOption>("Cinematic");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [isDragging, setIsDragging] = useState(false);
  const { usage, isLoading: isUsageLoading, refreshUsage } = useUsage();
  const { isLoaded, user } = useUser();
  const hasNoCredits = Boolean(usage?.isAuthenticated && usage.remainingCredits <= 0);

  const canGenerate = useMemo(
    () => Boolean(user && file && !hasNoCredits) && status !== "loading",
    [file, hasNoCredits, status, user],
  );

  function acceptFile(nextFile: File | null) {
    if (hasNoCredits) {
      setMessage("You have used all your 3 free credits.");
      setStatus("error");
      return;
    }

    if (!nextFile) return;

    if (!ACCEPTED_IMAGE_TYPES.has(nextFile.type)) {
      setMessage("Please upload a PNG, JPG, WEBP, or HEIC image.");
      setStatus("error");
      return;
    }

    setFile(nextFile);
    setResultUrl(null);
    setMessage(null);
    setPreviewUrl(nextFile ? URL.createObjectURL(nextFile) : null);
  }

  function onFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    acceptFile(event.target.files?.[0] ?? null);
  }

  function onDragOver(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    if (hasNoCredits) return;
    setIsDragging(true);
  }

  function onDragLeave(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsDragging(false);
  }

  function onDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsDragging(false);
    if (hasNoCredits) {
      setMessage("You have used all your 3 free credits.");
      setStatus("error");
      return;
    }
    acceptFile(event.dataTransfer.files?.[0] ?? null);
  }

  async function generate() {
    if (!user || !file) return;
    setStatus("loading");
    setMessage(null);

    const formData = new FormData();
    formData.append("image", file);
    formData.append("style", style);

    try {
      const response = await fetch("/api/generate", { method: "POST", body: formData });
      const text = await response.text();

      if (!text) {
        throw new Error("The server returned an empty response. Please try again.");
      }

      let payload: {
        generatedImageUrl?: string;
        remainingCredits?: number;
        usedFallback?: boolean;
        error?: string;
        debugCode?: string;
        provider?: string;
      };

      try {
        payload = JSON.parse(text);
      } catch {
        throw new Error("The server returned an invalid response. Please try again.");
      }

      if (!response.ok) {
        const devSuffix =
          process.env.NODE_ENV === "development" && payload.debugCode
            ? payload.provider
              ? ` (${payload.provider}: ${payload.debugCode})`
              : ` (${payload.debugCode})`
            : "";
        if (payload.debugCode === "NO_CREDITS_LEFT") {
          await refreshUsage();
        }
        throw new Error(`${payload.error ?? "Generation failed"}${devSuffix}`);
      }
      if (!payload.generatedImageUrl || typeof payload.remainingCredits !== "number") {
        throw new Error("The server returned an incomplete response. Please try again.");
      }

      setResultUrl(payload.generatedImageUrl);
      await refreshUsage();
      setMessage("Your styled image is ready.");
      setStatus("success");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something went wrong");
      setStatus("error");
    }
  }

  return (
    <section className="glass rounded-[2rem] p-4 sm:p-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_0.85fr]">
        <div className="space-y-5">
          {!isLoaded ? (
            <div className="min-h-64 animate-pulse rounded-[1.5rem] border border-dashed border-slate-200 bg-white/70" />
          ) : user ? (
            <label
              onDragOver={hasNoCredits ? undefined : onDragOver}
              onDragLeave={hasNoCredits ? undefined : onDragLeave}
              onDrop={hasNoCredits ? undefined : onDrop}
              className={`group flex min-h-64 cursor-pointer flex-col items-center justify-center rounded-[1.5rem] border border-dashed p-6 text-center transition ${
                hasNoCredits
                  ? "cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400"
                  : isDragging
                  ? "border-electric bg-cyan-50/70"
                  : "border-slate-300 bg-white/80 hover:border-electric hover:bg-cyan-50/40"
              }`}
            >
              <ImagePlus className="mb-3 h-9 w-9 text-electric" />
              <span className="font-medium">
                {hasNoCredits ? "No credits left" : isDragging ? "Drop your image here" : "Upload your image"}
              </span>
              <span className="mt-1 text-sm text-slate-500">PNG, JPG, WEBP, or HEIC</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/heic"
                className="hidden"
                onChange={onFileChange}
                disabled={hasNoCredits}
              />
            </label>
          ) : (
            <div className="flex min-h-64 flex-col items-center justify-center rounded-[1.5rem] border border-dashed border-electric bg-cyan-50/60 p-6 text-center">
              <ImagePlus className="mb-3 h-9 w-9 text-electric" />
              <span className="font-medium">Upload locked</span>
              <span className="mt-1 text-sm text-slate-500">Sign in to upload and generate images.</span>
              <SignInButton mode="modal">
                <button className="mt-5 rounded-2xl bg-navy px-5 py-3 font-medium text-white transition hover:-translate-y-0.5 hover:bg-slate-900">
                  Sign in to get 3 free credits
                </button>
              </SignInButton>
            </div>
          )}

          <div>
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-slate-600">
              <Wand2 className="h-4 w-4" /> Choose style
            </div>
            <div className="flex flex-wrap gap-2">
              {STYLE_OPTIONS.map((option) => (
                <button
                  key={option}
                  onClick={() => setStyle(option)}
                  className={`rounded-full px-4 py-2 text-sm transition ${
                    style === option
                      ? "bg-navy text-white shadow-lg"
                      : "border border-slate-200 bg-white hover:border-electric hover:text-electric"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={generate}
            disabled={!canGenerate}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-navy px-5 py-4 font-medium text-white transition hover:-translate-y-0.5 hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" /> {status === "loading" ? "Generating your image..." : "Generate image"}
          </button>

          {hasNoCredits && <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">You have used all your 3 free credits.</p>}

          {status === "loading" && (
            <div className="space-y-2">
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full w-2/3 animate-pulse rounded-full bg-gradient-to-r from-electric to-cyanSoft" />
              </div>
              <p className="text-sm text-slate-500">Generating your image...</p>
            </div>
          )}

          {message && (
            <p className={`rounded-2xl px-4 py-3 text-sm ${status === "error" ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"}`}>
              {message}
            </p>
          )}
        </div>

        <div className="space-y-4">
          <div className="overflow-hidden rounded-[1.5rem] border border-slate-200 bg-slate-50">
            {status === "loading" ? (
              <div className="aspect-square animate-pulse bg-gradient-to-br from-slate-100 via-white to-slate-200" />
            ) : resultUrl ? (
              <Image src={resultUrl} alt="Generated result" width={900} height={900} className="aspect-square w-full object-cover" />
            ) : previewUrl ? (
              <Image src={previewUrl} alt="Uploaded preview" width={900} height={900} className="aspect-square w-full object-cover" />
            ) : (
              <div className="flex aspect-square items-center justify-center bg-gradient-to-br from-cyan-50 via-white to-blue-50 text-sm text-slate-400">
                Image preview
              </div>
            )}
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm">
            {usage?.isAuthenticated ? (
              <CreditDisplay usage={usage} isLoading={isUsageLoading} />
            ) : (
              <span className="font-semibold text-slate-600">Sign in to view credits</span>
            )}
          </div>

          {resultUrl && (
            <DownloadButton url={resultUrl} filename="image-style-ai-result.png" />
          )}
        </div>
      </div>
    </section>
  );
}
