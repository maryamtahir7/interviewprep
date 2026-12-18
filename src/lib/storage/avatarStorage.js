import "server-only";
import crypto from "crypto";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 2 * 1024 * 1024; // 2 MB

export class StorageConfigError extends Error {
  constructor(message) {
    super(message);
    this.name = "StorageConfigError";
  }
}

export async function uploadAvatarFile(file, userId) {
  if (!file || typeof file.arrayBuffer !== "function") {
    throw new Error("Please select an image file to upload.");
  }
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error("Only JPEG, PNG, and WebP images are supported.");
  }
  if (file.size > MAX_BYTES) {
    throw new Error("Avatar image must be 2 MB or smaller.");
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const filename = `avatars/${userId}-${Date.now()}.${ext}`;

  // Option 1: Vercel Blob
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const res = await fetch(`https://blob.vercel-storage.com/${filename}`, {
      method: "PUT",
      headers: {
        authorization: `Bearer ${process.env.BLOB_READ_WRITE_TOKEN}`,
        "x-content-type": file.type,
        "x-add-random-suffix": "1",
      },
      body: buffer,
    });
    if (!res.ok) {
      throw new Error("Failed to upload avatar to Vercel Blob storage.");
    }
    const data = await res.json();
    return data.url;
  }

  // Option 2: Cloudinary signed upload
  if (
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  ) {
    const timestamp = Math.floor(Date.now() / 1000);
    const folder = "interviewprep-avatars";
    const publicId = `${userId}-${timestamp}`;
    const toSign = `folder=${folder}&public_id=${publicId}&timestamp=${timestamp}${process.env.CLOUDINARY_API_SECRET}`;
    const signature = crypto.createHash("sha1").update(toSign).digest("hex");

    const formData = new FormData();
    formData.append("file", new Blob([buffer], { type: file.type }), `avatar.${ext}`);
    formData.append("api_key", process.env.CLOUDINARY_API_KEY);
    formData.append("timestamp", String(timestamp));
    formData.append("folder", folder);
    formData.append("public_id", publicId);
    formData.append("signature", signature);

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(process.env.CLOUDINARY_CLOUD_NAME)}/image/upload`,
      { method: "POST", body: formData },
    );
    if (!res.ok) {
      throw new Error("Failed to upload avatar to Cloudinary.");
    }
    const data = await res.json();
    return data.secure_url;
  }

  throw new StorageConfigError(
    "Persistent avatar storage is not configured. Set BLOB_READ_WRITE_TOKEN (Vercel Blob) or CLOUDINARY_CLOUD_NAME / CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET in your environment, or provide an HTTPS avatar URL.",
  );
}
