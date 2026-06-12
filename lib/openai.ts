import OpenAI, { toFile } from "openai";
import sharp from "sharp";
import type { StyleOption } from "@/lib/constants";
import { getErrorDetails } from "@/lib/provider-error";

export const IMAGE_MODEL = "gpt-image-1";

export class OpenAIImageGenerationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "OpenAIImageGenerationError";
  }
}

export class InvalidImageFormatError extends Error {
  constructor(message = "Invalid image format. Please upload PNG or JPG.") {
    super(message);
    this.name = "InvalidImageFormatError";
  }
}

function buildPrompt(style: StyleOption) {
  const styleInstructions: Record<StyleOption, string> = {
    Cartoon: "a premium editorial cartoon illustration with clean linework, expressive colors, and polished shading",
    Cinematic: "a cinematic still with dramatic lighting, rich contrast, filmic color grading, and realistic detail",
    Anime: "a high-quality anime illustration with crisp line art, expressive eyes, and polished cel shading",
    "3D Avatar": "a stylized high-end 3D avatar render with soft studio lighting, detailed materials, and appealing proportions",
    "Professional Portrait": "a refined professional portrait with natural skin tones, studio lighting, and a premium corporate finish",
  };

  return [
    `Transform the uploaded image into ${styleInstructions[style]}.`,
    "Preserve the original subject, pose, facial identity, composition, and key clothing details.",
    "Do not add text, watermarks, borders, or extra people.",
    "Return a polished, high-resolution image suitable for a premium AI styling product.",
  ].join(" ");
}

async function fetchOriginalImageBuffer(imageUrl: string) {
  const response = await fetch(imageUrl);
  if (!response.ok) {
    throw new OpenAIImageGenerationError(`Unable to fetch source image: ${response.status}`);
  }

  return Buffer.from(await response.arrayBuffer());
}

async function normalizeToPng(imageBuffer: Buffer) {
  try {
    if (imageBuffer.byteLength === 0 || imageBuffer.byteLength > 50 * 1024 * 1024) {
      throw new InvalidImageFormatError();
    }

    const image = sharp(imageBuffer, { failOn: "error" });
    const metadata = await image.metadata();

    if (!metadata.width || !metadata.height) {
      throw new InvalidImageFormatError();
    }

    const supportedFormats = new Set(["png", "jpeg", "jpg", "webp", "heif", "heic"]);
    if (!metadata.format || !supportedFormats.has(metadata.format)) {
      throw new InvalidImageFormatError();
    }

    return await image.ensureAlpha().png().toBuffer();
  } catch (error) {
    if (error instanceof InvalidImageFormatError) throw error;
    console.error("[OpenAI] image normalization failure", error);
    throw new InvalidImageFormatError();
  }
}

export async function generateStyledImage(imageUrl: string, style: StyleOption) {
  console.log("[OpenAI] image generation start", { model: IMAGE_MODEL, style, source: "cloudinary" });

  try {
    const sourceBuffer = await fetchOriginalImageBuffer(imageUrl);
    const pngBuffer = await normalizeToPng(sourceBuffer);

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const result = await openai.images.edit({
      model: IMAGE_MODEL,
      image: await toFile(pngBuffer, "input.png", { type: "image/png" }),
      prompt: buildPrompt(style),
      size: "1024x1024",
    });

    const base64 = result.data?.[0]?.b64_json;
    if (!base64) throw new Error("OpenAI returned no image payload");

    console.log("[OpenAI] image generation success", {
      model: IMAGE_MODEL,
      style,
      bytes: Buffer.byteLength(base64, "base64"),
    });

    return Buffer.from(base64, "base64");
  } catch (error) {
    if (error instanceof InvalidImageFormatError) {
      console.error("[OpenAI] invalid image input", error);
      throw error;
    }

    console.error("[OpenAI] image generation failure", error);
    console.error("[OpenAI] image generation failure details", {
      model: IMAGE_MODEL,
      ...getErrorDetails(error),
    });
    const details = getErrorDetails(error);
    throw new OpenAIImageGenerationError(details.message);
  }
}
