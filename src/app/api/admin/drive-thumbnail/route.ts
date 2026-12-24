import { NextResponse } from "next/server";
import { isGoogleDriveFileId } from "@/lib/google-drive";
import { getAdminUser } from "@/lib/supabase-server";

const MAX_THUMBNAIL_BYTES = 10 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
]);

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const fileId = new URL(request.url).searchParams.get("fileId") || "";
  if (!isGoogleDriveFileId(fileId)) {
    return NextResponse.json({ error: "Invalid Google Drive file ID." }, { status: 400 });
  }

  const thumbnailUrl = new URL("https://drive.google.com/thumbnail");
  thumbnailUrl.searchParams.set("id", fileId);
  thumbnailUrl.searchParams.set("sz", "w1280");

  let response: Response;
  try {
    response = await fetch(thumbnailUrl, {
      redirect: "follow",
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
      headers: { Accept: "image/avif,image/webp,image/png,image/jpeg,image/gif" },
    });
  } catch {
    return NextResponse.json({ error: "Google Drive thumbnail request failed." }, { status: 502 });
  }

  const finalHost = new URL(response.url).hostname;
  if (
    !response.ok ||
    (finalHost !== "drive.google.com" && !finalHost.endsWith(".googleusercontent.com"))
  ) {
    return NextResponse.json({ error: "No public thumbnail is available for this video." }, { status: 404 });
  }

  const contentType = response.headers.get("content-type")?.split(";")[0].trim().toLowerCase() || "";
  if (!ALLOWED_IMAGE_TYPES.has(contentType) || !response.body) {
    return NextResponse.json({ error: "Google Drive did not return an image thumbnail." }, { status: 404 });
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > MAX_THUMBNAIL_BYTES) {
        await reader.cancel();
        return NextResponse.json({ error: "The thumbnail exceeds the 10 MB limit." }, { status: 413 });
      }
      chunks.push(value);
    }
  } catch {
    return NextResponse.json({ error: "Google Drive thumbnail download failed." }, { status: 502 });
  }

  if (totalBytes === 0) {
    return NextResponse.json({ error: "Google Drive returned an empty thumbnail." }, { status: 404 });
  }

  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return new Response(bytes, {
    headers: {
      "Content-Type": contentType,
      "Content-Length": String(totalBytes),
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
