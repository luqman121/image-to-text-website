"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { downloadImageFile } from "@/lib/download";

type DownloadButtonProps = {
  url: string;
  filename: string;
  className?: string;
};

export function DownloadButton({ url, filename, className }: DownloadButtonProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDownload() {
    setIsDownloading(true);
    setError(null);

    try {
      await downloadImageFile(url, filename);
    } catch {
      setError("Unable to download the image right now.");
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <div className="space-y-2">
      <button
        onClick={handleDownload}
        disabled={isDownloading}
        className={
          className ??
          "inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 px-4 py-3 font-medium transition hover:border-electric hover:text-electric disabled:cursor-not-allowed disabled:opacity-60"
        }
      >
        <Download className="h-4 w-4" />
        {isDownloading ? "Downloading..." : "Download image"}
      </button>
      {error && <p className="text-sm text-rose-600">{error}</p>}
    </div>
  );
}
