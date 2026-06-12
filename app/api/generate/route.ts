import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import { FREE_ACCOUNT_LIMIT, STYLE_OPTIONS } from "@/lib/constants";
import { CloudinaryUploadError, uploadImageBuffer } from "@/lib/cloudinary";
import {
  generateStyledImage,
  IMAGE_MODEL,
  InvalidImageFormatError,
  OpenAIImageGenerationError,
} from "@/lib/openai";
import { prisma } from "@/lib/prisma";
import { getUserUsage } from "@/lib/usage";
import { syncCurrentUser } from "@/lib/user";
import { getErrorDetails } from "@/lib/provider-error";

const schema = z.object({
  style: z.enum(STYLE_OPTIONS),
});

function getMissingEnvVars() {
  const requiredEnvVars = [
    "DATABASE_URL",
    "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY",
    "CLERK_SECRET_KEY",
    "CLOUDINARY_CLOUD_NAME",
    "CLOUDINARY_API_KEY",
    "CLOUDINARY_API_SECRET",
    "OPENAI_API_KEY",
  ] as const;

  return requiredEnvVars.filter((name) => !process.env[name]);
}

type Provider = "openai" | "cloudinary" | "database" | "unknown";

function buildErrorResponse(error: unknown) {
  const details = getErrorDetails(error);

  if (error instanceof CloudinaryUploadError) {
    return {
      error: details.message,
      debugCode: "CLOUDINARY_UPLOAD_FAILED",
      provider: "cloudinary" as Provider,
    };
  }

  if (error instanceof OpenAIImageGenerationError) {
    return {
      error: details.message,
      debugCode: "OPENAI_IMAGE_GENERATION_FAILED",
      provider: "openai" as Provider,
    };
  }

  if (error instanceof InvalidImageFormatError) {
    return {
      error: "Invalid image format. Please upload PNG or JPG.",
      debugCode: "INVALID_IMAGE_FORMAT",
      provider: "openai" as Provider,
    };
  }

  if (
    details.message.includes("Can't reach database server") ||
    details.message.includes("database") ||
    details.code?.startsWith("P")
  ) {
    return {
      error: details.message,
      debugCode: "DATABASE_OPERATION_FAILED",
      provider: "database" as Provider,
    };
  }

  return {
    error: details.message,
    debugCode: "UNKNOWN_GENERATION_ERROR",
    provider: "unknown" as Provider,
  };
}

function buildApiResponse(
  error: string,
  debugCode: string,
  provider?: Provider,
) {
  return provider ? { error, debugCode, provider } : { error, debugCode };
}

export async function POST(request: Request) {
  try {
    console.log("[Generate API] received request");
    const missingEnvVars = getMissingEnvVars();
    if (missingEnvVars.length > 0) {
      console.error("Missing required environment variables", missingEnvVars);
      return NextResponse.json(
        { error: `Missing required environment variables: ${missingEnvVars.join(", ")}` },
        { status: 500 },
      );
    }

    console.log("[Generate API] validated env");

    const formData = await request.formData();
    const image = formData.get("image");
    const style = formData.get("style");
    const parsed = schema.safeParse({ style });

    if (!(image instanceof File)) {
      return NextResponse.json({ error: "Please upload an image file." }, { status: 400 });
    }

    if (!style || !parsed.success) {
      return NextResponse.json({ error: "Please choose a valid style." }, { status: 400 });
    }

    if (!image.type.startsWith("image/")) {
      return NextResponse.json({ error: "Only image uploads are supported." }, { status: 400 });
    }

    const { userId: clerkUserId } = await auth();
    if (!clerkUserId) {
      return NextResponse.json(
        buildApiResponse("Please sign in to generate images.", "AUTH_REQUIRED"),
        { status: 401 },
      );
    }

    const user = await syncCurrentUser();
    const usage = await getUserUsage(user!.id);
    const limit = FREE_ACCOUNT_LIMIT;

    if (usage.remainingCredits <= 0) {
      return NextResponse.json(
        buildApiResponse("You have used all your 3 free credits.", "NO_CREDITS_LEFT"),
        { status: 403 },
      );
    }

    try {
      const imageBuffer = Buffer.from(await image.arrayBuffer());
      const originalUpload = await uploadImageBuffer(imageBuffer, "image-style-ai/originals");
      console.log("[Generate API] uploaded to Cloudinary", { target: "original" });
      console.log("[Generate API] started OpenAI generation", { model: IMAGE_MODEL, style: parsed.data.style });
      const generatedBuffer = await generateStyledImage(originalUpload.secure_url, parsed.data.style);
      console.log("[Generate API] OpenAI success", { model: IMAGE_MODEL });
      const generatedUpload = await uploadImageBuffer(generatedBuffer, "image-style-ai/generated");
      console.log("[Generate API] uploaded to Cloudinary", { target: "generated" });

      await prisma.generation.create({
        data: {
          userId: user?.id,
          originalImageUrl: originalUpload.secure_url,
          generatedImageUrl: generatedUpload.secure_url,
          style: parsed.data.style,
        },
      });
      console.log("[Generate API] saved to database");

      const response = NextResponse.json({
        generatedImageUrl: generatedUpload.secure_url,
        remainingCredits: Math.max(limit - usage.usedCredits - 1, 0),
        usedFallback: false,
      });
      return response;
    } catch (error) {
      console.error("[Generate API] generation request failed", error);
      const debugResponse = buildErrorResponse(error);
      console.error("[Generate API] provider context", { openaiModel: IMAGE_MODEL });
      return NextResponse.json(
        debugResponse,
        { status: 500 },
      );
    }
  } catch (error) {
    console.error("[Generate API] unhandled error", error);
    return NextResponse.json(buildErrorResponse(error), { status: 500 });
  }
}
