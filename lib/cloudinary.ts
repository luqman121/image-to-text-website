import { v2 as cloudinary } from "cloudinary";
import { getErrorDetails } from "@/lib/provider-error";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export class CloudinaryUploadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CloudinaryUploadError";
  }
}

export async function uploadImageBuffer(buffer: Buffer, folder: string) {
  console.log("[Cloudinary] upload start", { folder, bytes: buffer.byteLength });

  return new Promise<{ secure_url: string }>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: "image" },
      (error, result) => {
        if (error || !result) {
          const details = getErrorDetails(error ?? new Error("Cloudinary upload failed"));
          console.error("[Cloudinary] upload failure", error);
          console.error("[Cloudinary] upload failure details", details);
          return reject(new CloudinaryUploadError(details.message));
        }

        console.log("[Cloudinary] upload success", {
          folder,
          publicId: result.public_id,
          url: result.secure_url,
        });
        resolve({ secure_url: result.secure_url });
      },
    );

    stream.on("error", (error) => {
      const details = getErrorDetails(error);
      console.error("[Cloudinary] stream failure", error);
      console.error("[Cloudinary] stream failure details", details);
      reject(new CloudinaryUploadError(details.message));
    });

    stream.end(buffer);
  });
}
