import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url).searchParams.get("url");

    if (!url) {
      return NextResponse.json({ error: "Missing image URL." }, { status: 400 });
    }

    const parsedUrl = new URL(url);
    if (parsedUrl.protocol !== "https:" || parsedUrl.hostname !== "res.cloudinary.com") {
      return NextResponse.json({ error: "Unsupported download URL." }, { status: 400 });
    }

    const response = await fetch(parsedUrl);
    if (!response.ok) {
      return NextResponse.json({ error: "Unable to fetch image." }, { status: 502 });
    }

    const contentType = response.headers.get("content-type") ?? "image/png";
    const image = await response.arrayBuffer();

    return new NextResponse(image, {
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": 'attachment; filename="image-style-ai-result.png"',
      },
    });
  } catch (error) {
    console.error("[Download API] failed", error);
    return NextResponse.json({ error: "Unable to download image." }, { status: 500 });
  }
}
