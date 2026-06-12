"use client";

export async function downloadImageFile(url: string, filename: string) {
  try {
    let response = await fetch(url);
    if (!response.ok) throw new Error("Direct image download failed");

    let blob = await response.blob();

    if (!blob.type.startsWith("image/")) {
      response = await fetch(`/api/download?url=${encodeURIComponent(url)}`);
      if (!response.ok) throw new Error("Image download failed");
      blob = await response.blob();
    }

    triggerDownload(blob, filename);
  } catch {
    const response = await fetch(`/api/download?url=${encodeURIComponent(url)}`);
    if (!response.ok) throw new Error("Image download failed");
    const blob = await response.blob();
    triggerDownload(blob, filename);
  }
}

function triggerDownload(blob: Blob, filename: string) {
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(objectUrl);
}
