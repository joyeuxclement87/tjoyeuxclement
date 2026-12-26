'use client';

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  TbArrowUp,
  TbArrowDown,
  TbPhoto,
  TbVideo,
  TbTrash,
  TbArrowUpRight,
} from "react-icons/tb";
import { CATEGORIES, slugify } from "@/lib/project-utils";
import { getGoogleDriveFileId } from "@/lib/google-drive";
import { resolveProjectCoverPath } from "@/lib/project-media";
import { KNOWN_TOOLS, ToolIcon } from "@/components/ui/ToolBadge";
import VideoPlayer from "@/components/project/VideoPlayer";
import { BUCKET, storageUrl, type ProjectRow } from "@/lib/supabase";
import { createSupabaseBrowserClient } from "@/lib/supabase-browser";
import { googleDrivePreviewUrl } from "@/lib/google-drive";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
]);
const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

interface GalleryDraft {
  uid: string;
  id?: string; // existing project_media.id
  media_type: "image" | "video";
  media_path: string;
  file?: File;
  previewUrl: string;
  video_provider: string | null;
  video_id: string | null;
  videoInput: string;
  thumbnail_path: string | null;
  thumbnailFile?: File;
  thumbnailPreviewUrl: string;
  alt_text: string;
  caption: string;
  width: number | null;
  height: number | null;
}

const labelCls =
  "block text-[11px] font-mono uppercase tracking-[0.12em] text-[var(--muted)] mb-2";
const inputCls =
  "input-field w-full rounded-[14px] bg-[var(--background)] border border-[var(--border)] px-3.5 py-2.5 text-sm text-[var(--foreground)] placeholder:text-[var(--muted)]/60 hover:border-[var(--foreground)]/35";

function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return `"${file.name}" is not a supported image format (JPEG, PNG, WebP, AVIF, or GIF).`;
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return `"${file.name}" exceeds the 10 MB size limit.`;
  }
  return null;
}

function readImageDimensions(file: File): Promise<{ width: number | null; height: number | null }> {
  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      resolve({ width: img.naturalWidth || null, height: img.naturalHeight || null });
      URL.revokeObjectURL(objectUrl);
    };
    img.onerror = () => {
      resolve({ width: null, height: null });
      URL.revokeObjectURL(objectUrl);
    };
    img.src = objectUrl;
  });
}

function safeFileName(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "") || "image";
}

function isStoragePath(path: string | null | undefined): path is string {
  return typeof path === "string" && path.length > 0 && !/^https?:\/\//i.test(path) && !path.startsWith("google-drive:");
}

function getInitialCoverMediaUid(project?: ProjectRow): string {
  const coverPath = project?.cover_image_path;
  const media = project?.project_media ?? [];
  return (
    (coverPath
      ? media.find((item) =>
          item.media_type === "video"
            ? item.thumbnail_path === coverPath
            : item.media_path === coverPath
        )?.id
      : undefined) || ""
  );
}

function getDefaultVideoCoverUid(project?: ProjectRow): string {
  const media = project?.project_media ?? [];
  if (!media.some((item) => item.media_type === "image")) {
    return media.find((item) => item.media_type === "video" && item.thumbnail_path)?.id || "";
  }
  return "";
}

async function optimizeDriveThumbnail(source: Blob, fileId: string): Promise<File> {
  const bitmap = await createImageBitmap(source);
  const scale = Math.min(1, 1280 / bitmap.width, 1280 / bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    throw new Error("Could not prepare the video thumbnail.");
  }
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const optimized = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/webp", 0.84)
  );
  if (!optimized) throw new Error("Could not encode the video thumbnail as WebP.");
  const contentType = optimized.type || "image/png";
  if (!ALLOWED_IMAGE_TYPES.has(contentType)) {
    throw new Error("The browser returned an unsupported image format for the thumbnail.");
  }
  const extension = contentType === "image/jpeg" ? "jpg" : contentType.split("/")[1];
  return new File([optimized], `drive-${fileId}-thumbnail.${extension}`, { type: contentType });
}

async function fetchDriveThumbnail(fileId: string): Promise<File | null> {
  const response = await fetch(`/api/admin/drive-thumbnail?fileId=${encodeURIComponent(fileId)}`, {
    cache: "no-store",
  });
  if (response.status === 404) return null;
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.error || "Could not retrieve the Google Drive thumbnail.");
  }
  const thumbnail = await optimizeDriveThumbnail(await response.blob(), fileId);
  const validationError = validateImageFile(thumbnail);
  if (validationError) throw new Error(validationError);
  return thumbnail;
}

export default function ProjectEditor({
  initialProject,
}: {
  initialProject?: ProjectRow;
}) {
  const router = useRouter();
  const isEditing = Boolean(initialProject);

  // Project fields
  const [title, setTitle] = useState(initialProject?.title || "");
  const [slug, setSlug] = useState(initialProject?.slug || "");
  const [slugTouched, setSlugTouched] = useState(Boolean(initialProject));
  const [category, setCategory] = useState<string>(initialProject?.category || CATEGORIES[0]);
  const [shortDescription, setShortDescription] = useState(initialProject?.short_description || "");
  const [description, setDescription] = useState(initialProject?.description || "");
  const [client, setClient] = useState(initialProject?.client || "");
  const [projectYear, setProjectYear] = useState(
    initialProject?.project_year ? String(initialProject.project_year) : ""
  );
  const [role, setRole] = useState(initialProject?.role || "");
  const [tools, setTools] = useState<string[]>(initialProject?.tools || []);
  const [customTool, setCustomTool] = useState("");
  const [videoUrl, setVideoUrl] = useState(initialProject?.video_url || "");
  const [externalPlatform, setExternalPlatform] = useState(
    initialProject?.external_platform || "Instagram"
  );
  const [externalUrl, setExternalUrl] = useState(initialProject?.external_url || "");
  const [externalLabel, setExternalLabel] = useState(initialProject?.external_label || "");
  const [featured, setFeatured] = useState(Boolean(initialProject?.featured));
  const [displaySize, setDisplaySize] = useState<"auto" | "featured">(
    initialProject?.display_size === "featured" ? "featured" : "auto"
  );
  const [published, setPublished] = useState(Boolean(initialProject?.published));
  const [sortOrder, setSortOrder] = useState(String(initialProject?.sort_order ?? 0));

  // Cover image state
  const initialProjectCoverUid = getInitialCoverMediaUid(initialProject);
  const initialCoverMediaUid =
    initialProjectCoverUid || getDefaultVideoCoverUid(initialProject);
  const initialCoverMedia = initialProject?.project_media?.find(
    (media) => media.id === initialCoverMediaUid
  );
  const [coverMediaUid, setCoverMediaUid] = useState(initialCoverMediaUid);
  const [coverPath, setCoverPath] = useState(
    initialProjectCoverUid ? "" : initialProject?.cover_image_path || ""
  );
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState(
    initialProjectCoverUid ? "" : initialProject?.cover_image_path ? storageUrl(initialProject.cover_image_path) : ""
  );
  const [coverWidth, setCoverWidth] = useState<number | null>(
    initialCoverMedia?.width ?? initialProject?.cover_image_width ?? null
  );
  const [coverHeight, setCoverHeight] = useState<number | null>(
    initialCoverMedia?.height ?? initialProject?.cover_image_height ?? null
  );

  // Gallery state
  const [gallery, setGallery] = useState<GalleryDraft[]>(() =>
    [...(initialProject?.project_media ?? [])]
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
      .map((m) => {
        const isVideo = m.media_type === "video";
        const thumbnailPreviewUrl = m.thumbnail_path
          ? storageUrl(m.thumbnail_path)
          : isVideo && m.video_provider === "google_drive"
            ? ""
            : coverPreview;
        return {
          uid: m.id,
          id: m.id,
          media_type: m.media_type,
          media_path: m.media_path,
          previewUrl: isVideo ? thumbnailPreviewUrl : storageUrl(m.media_path),
          video_provider: m.video_provider ?? null,
          video_id: m.video_id ?? null,
          videoInput: m.video_provider === "google_drive" ? m.video_id || "" : "",
          thumbnail_path: m.thumbnail_path ?? null,
          thumbnailPreviewUrl,
          alt_text: m.alt_text || "",
          caption: m.caption || "",
          width: m.width ?? null,
          height: m.height ?? null,
        };
      })
  );
  const [removedStoragePaths, setRemovedStoragePaths] = useState<string[]>([]);
  const [driveUrl, setDriveUrl] = useState("");
  const [driveTitle, setDriveTitle] = useState("");
  const [driveCaption, setDriveCaption] = useState("");
  const [driveSharingConfirmed, setDriveSharingConfirmed] = useState(false);
  const [driveThumbnailFile, setDriveThumbnailFile] = useState<File | null>(null);
  const [driveThumbnailPreview, setDriveThumbnailPreview] = useState("");
  const [generatingDriveThumbnail, setGeneratingDriveThumbnail] = useState(false);
  const [regeneratingVideoUid, setRegeneratingVideoUid] = useState<string | null>(null);
  const [previewVideoUid, setPreviewVideoUid] = useState<string | null>(null);

  // Form status
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && new URLSearchParams(window.location.search).get("saved") === "1") {
      setSuccess("Project created and saved.");
    }
  }, []);

  // Auto-generate slug from title on new projects until manually edited
  useEffect(() => {
    if (!slugTouched) {
      setSlug(slugify(title));
    }
  }, [title, slugTouched]);

  async function handleCoverSelect(file: File | undefined) {
    if (!file) return;
    setError(null);
    const err = validateImageFile(file);
    if (err) {
      setError(err);
      return;
    }
    if (isStoragePath(coverPath) && !coverFile) {
      setRemovedStoragePaths((prev) => [...prev, coverPath]);
    }
    const dims = await readImageDimensions(file);
    if (coverPreview.startsWith("blob:")) URL.revokeObjectURL(coverPreview);
    setCoverMediaUid("");
    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
    setCoverWidth(dims.width);
    setCoverHeight(dims.height);
  }

  function handleCoverRemove() {
    if (isStoragePath(coverPath) && !coverFile) {
      setRemovedStoragePaths((prev) => [...prev, coverPath]);
    }
    if (coverPreview.startsWith("blob:")) URL.revokeObjectURL(coverPreview);
    setCoverFile(null);
    setCoverPath("");
    setCoverPreview("");
    setCoverWidth(null);
    setCoverHeight(null);
  }

  function selectGalleryCover(uid: string) {
    const item = gallery.find((candidate) => candidate.uid === uid);
    if (!item) return;
    if (item.media_type === "video" && !item.thumbnail_path && !item.thumbnailFile) {
      setError("Retrieve or choose this video's thumbnail before using it as the project cover.");
      return;
    }
    if (coverPreview.startsWith("blob:")) URL.revokeObjectURL(coverPreview);
    setCoverFile(null);
    setCoverPreview(coverPath ? storageUrl(coverPath) : "");
    setCoverMediaUid(uid);
    setCoverWidth(item.width);
    setCoverHeight(item.height);
    setError(null);
  }

  async function handleGalleryAdd(files: FileList | null) {
    if (!files || files.length === 0) return;
    setError(null);

    const nextItems: GalleryDraft[] = [];
    for (const file of Array.from(files)) {
      const err = validateImageFile(file);
      if (err) {
        setError(err);
        continue;
      }
      const dims = await readImageDimensions(file);
      nextItems.push({
        uid: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        media_type: "image",
        media_path: "",
        file,
        previewUrl: URL.createObjectURL(file),
        video_provider: null,
        video_id: null,
        videoInput: "",
        thumbnail_path: null,
        thumbnailPreviewUrl: "",
        alt_text: "",
        caption: "",
        width: dims.width,
        height: dims.height,
      });
    }
    if (nextItems.length > 0) {
      setGallery((prev) => [...prev, ...nextItems]);
    }
  }

  async function handleGalleryReplace(uid: string, file: File | undefined) {
    if (!file) return;
    if (gallery.find((item) => item.uid === uid)?.media_type !== "image") return;
    setError(null);
    const err = validateImageFile(file);
    if (err) {
      setError(err);
      return;
    }
    const target = gallery.find((item) => item.uid === uid);
    if (!target || target.media_type !== "image") return;
    if (isStoragePath(target.media_path) && !target.file) {
      setRemovedStoragePaths((paths) => [...paths, target.media_path]);
    }
    if (target.previewUrl.startsWith("blob:")) URL.revokeObjectURL(target.previewUrl);
    const dims = await readImageDimensions(file);
    const previewUrl = URL.createObjectURL(file);
    setGallery((prev) =>
      prev.map((item) => {
        if (item.uid !== uid) return item;
        return {
          ...item,
          file,
          previewUrl,
          width: dims.width,
          height: dims.height,
        };
      })
    );
  }

  function handleGalleryRemove(uid: string) {
    const target = gallery.find((g) => g.uid === uid);
    if (target) {
      const mediaPath = target.media_path;
      const thumbnailPath = target.thumbnail_path;
      if (isStoragePath(mediaPath) && !target.file) {
        setRemovedStoragePaths((prev) => [...prev, mediaPath]);
      }
      if (isStoragePath(thumbnailPath) && !target.thumbnailFile) {
        setRemovedStoragePaths((prev) => [...prev, thumbnailPath]);
      }
      if (target.previewUrl.startsWith("blob:")) URL.revokeObjectURL(target.previewUrl);
      if (target.thumbnailPreviewUrl.startsWith("blob:")) URL.revokeObjectURL(target.thumbnailPreviewUrl);
    }
    if (coverMediaUid === uid) {
      setCoverMediaUid("");
      setCoverWidth(null);
      setCoverHeight(null);
      if (coverPath === target?.media_path || coverPath === target?.thumbnail_path) {
        setCoverPath("");
        setCoverPreview("");
      }
    }
    setGallery((prev) => prev.filter((g) => g.uid !== uid));
  }

  async function addDriveVideo() {
    setError(null);
    const fileId = getGoogleDriveFileId(driveUrl);
    if (!fileId) {
      setError("Enter a valid Google Drive video sharing URL or file ID.");
      return;
    }
    if (!driveTitle.trim()) {
      setError("A title is required for each video.");
      return;
    }
    if (!driveSharingConfirmed) {
      setError("Confirm that the Drive file is shared as Anyone with the link – Viewer.");
      return;
    }
    setGeneratingDriveThumbnail(true);
    let thumbnailFile = driveThumbnailFile;
    let thumbnailPreview = driveThumbnailPreview;
    let thumbnailError: string | null = null;
    try {
      if (!thumbnailFile) {
        thumbnailFile = await fetchDriveThumbnail(fileId);
        if (thumbnailFile) thumbnailPreview = URL.createObjectURL(thumbnailFile);
      }
    } catch (err) {
      thumbnailError = err instanceof Error ? err.message : "Could not retrieve the Drive thumbnail.";
    } finally {
      setGeneratingDriveThumbnail(false);
    }
    if (!thumbnailFile) {
      setError(
        thumbnailError
          ? `${thumbnailError} Add a thumbnail image before saving this video.`
          : "Drive did not provide a public thumbnail. Add a thumbnail image before saving this video."
      );
    }
    const dimensions = thumbnailFile
      ? await readImageDimensions(thumbnailFile)
      : { width: null, height: null };
    const uid = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setGallery((prev) => [
      ...prev,
      {
        uid,
        media_type: "video",
        media_path: `google-drive:${fileId}`,
        previewUrl: thumbnailPreview,
        video_provider: "google_drive",
        video_id: fileId,
        videoInput: fileId,
        thumbnail_path: null,
        thumbnailFile: thumbnailFile || undefined,
        thumbnailPreviewUrl: thumbnailPreview,
        alt_text: driveTitle.trim(),
        caption: driveCaption.trim(),
        width: dimensions.width,
        height: dimensions.height,
      },
    ]);
    if (!coverMediaUid && !gallery.some((item) => item.media_type === "image") &&
      !gallery.some((item) => item.media_type === "video")) {
      setCoverMediaUid(uid);
    }
    setDriveUrl("");
    setDriveTitle("");
    setDriveCaption("");
    setDriveSharingConfirmed(false);
    setDriveThumbnailFile(null);
    setDriveThumbnailPreview("");
  }

  function handleDriveThumbnailSelect(file: File | undefined) {
    if (!file) return;
    const err = validateImageFile(file);
    if (err) {
      setError(err);
      return;
    }
    if (driveThumbnailPreview.startsWith("blob:")) URL.revokeObjectURL(driveThumbnailPreview);
    setDriveThumbnailFile(file);
    setDriveThumbnailPreview(URL.createObjectURL(file));
    setError(null);
  }

  async function handleGalleryThumbnailSelect(uid: string, file: File | undefined) {
    if (!file) return;
    const err = validateImageFile(file);
    if (err) {
      setError(err);
      return;
    }
    const target = gallery.find((item) => item.uid === uid);
    if (!target || target.media_type !== "video") return;
    if (isStoragePath(target.thumbnail_path) && !target.thumbnailFile) {
      setRemovedStoragePaths((paths) => [...paths, target.thumbnail_path!]);
    }
    if (target.thumbnailPreviewUrl.startsWith("blob:")) URL.revokeObjectURL(target.thumbnailPreviewUrl);
    const preview = URL.createObjectURL(file);
    const dimensions = await readImageDimensions(file);
    if (!coverMediaUid && !gallery.some((item) => item.media_type === "image")) {
      setCoverMediaUid(uid);
    }
    setError(null);
    setGallery((prev) =>
      prev.map((item) => {
        if (item.uid !== uid) return item;
        return {
          ...item,
          thumbnail_path: null,
          thumbnailFile: file,
          thumbnailPreviewUrl: preview,
          previewUrl: preview,
          width: dimensions.width,
          height: dimensions.height,
        };
      })
    );
  }

  async function regenerateDriveThumbnail(uid: string, fileId: string) {
    setError(null);
    setRegeneratingVideoUid(uid);
    try {
      const thumbnail = await fetchDriveThumbnail(fileId);
      if (!thumbnail) {
        throw new Error("Google Drive did not provide a public thumbnail for this video.");
      }
      await handleGalleryThumbnailSelect(uid, thumbnail);
      setSuccess("A fresh thumbnail is ready; save the project to publish it.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not regenerate the Drive thumbnail.");
    } finally {
      setRegeneratingVideoUid(null);
    }
  }

  function moveGalleryItem(index: number, dir: -1 | 1) {
    const nextIdx = index + dir;
    if (nextIdx < 0 || nextIdx >= gallery.length) return;
    setGallery((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(nextIdx, 0, item);
      return copy;
    });
  }

  async function saveProject(overridePublished?: boolean) {
    if (saving) return;
    setError(null);
    setSuccess(null);

    const targetPublished = overridePublished ?? published;
    const cleanTitle = title.trim();
    const cleanSlug = slugify(slug.trim());
    const cleanShort = shortDescription.trim();
    const cleanExternalUrl = externalUrl.trim();
    const yearNum = projectYear.trim() ? Number(projectYear.trim()) : null;
    const orderNum = sortOrder.trim() ? Number(sortOrder.trim()) : 0;

    if (cleanExternalUrl) {
      let parsed: URL;
      try {
        parsed = new URL(cleanExternalUrl);
      } catch {
        setError("External publication URL must be a valid URL (starting with https://).");
        return;
      }
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        setError("External publication URL must start with http:// or https://.");
        return;
      }
      if (
        externalPlatform === "Instagram" &&
        (!/instagram\.com/i.test(parsed.hostname) ||
          !/^\/(p|reel|reels|tv)\/[^/]+/i.test(parsed.pathname))
      ) {
        setError(
          "Instagram reference must link to a specific post or Reel (e.g. https://www.instagram.com/p/... or /reel/...), not a generic profile."
        );
        return;
      }
    }

    if (!cleanTitle) {
      setError("Project title is required.");
      return;
    }
    if (!cleanSlug || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(cleanSlug)) {
      setError("URL slug must use lowercase letters, numbers, and hyphens only.");
      return;
    }
    if (!cleanShort) {
      setError("Short description is required.");
      return;
    }
    const selectedCoverDraft = gallery.find((item) => item.uid === coverMediaUid);
    if (coverMediaUid && !selectedCoverDraft) {
      setError("Choose a valid item from the gallery as the project cover.");
      return;
    }
    if (!coverMediaUid && !coverPreview && !coverPath && !coverFile) {
      setError("A cover image is required.");
      return;
    }
    if (yearNum !== null && (!Number.isInteger(yearNum) || yearNum < 1990 || yearNum > 2100)) {
      setError("Project year must be a valid 4-digit year (1990–2100).");
      return;
    }
    if (!Number.isInteger(orderNum)) {
      setError("Display order must be a whole number.");
      return;
    }
    for (const item of gallery) {
      if (item.media_type !== "video") continue;
      const input = item.videoInput.trim();
      if (item.video_provider === "google_drive" || input) {
        const fileId = getGoogleDriveFileId(input || item.video_id || "");
        if (!fileId) {
          setError(`Enter a valid Google Drive sharing URL or file ID for “${item.alt_text || "video"}”.`);
          return;
        }
        if (!item.alt_text.trim()) {
          setError("A title is required for each Google Drive video.");
          return;
        }
        if (!item.thumbnail_path && !item.thumbnailFile) {
          setError(`Add or regenerate the thumbnail for “${item.alt_text}” before saving.`);
          return;
        }
      }
    }

    setSaving(true);
    try {
      const supabase = createSupabaseBrowserClient();

      // 1. Upload gallery images and video thumbnails.
      const finalGallery: GalleryDraft[] = [];
      for (let i = 0; i < gallery.length; i++) {
        const item = gallery[i];
        let mediaPath = item.media_path;
        let videoProvider = item.video_provider;
        let videoId = item.video_id;
        let thumbnailPath = item.thumbnail_path;
        if (item.file) {
          const path = `${cleanSlug}/gallery-${Date.now()}-${i}-${safeFileName(item.file.name)}`;
          const { error: uploadErr } = await supabase.storage
            .from(BUCKET)
            .upload(path, item.file, { upsert: false, contentType: item.file.type });
          if (uploadErr) throw new Error(`Gallery upload failed: ${uploadErr.message}`);
          mediaPath = path;
        }
        if (item.media_type === "video") {
          const hasVideoDimensions = item.width !== null || item.height !== null;
          if (
            hasVideoDimensions &&
            (
              !item.width ||
              !item.height ||
              item.width <= 0 ||
              item.height <= 0 ||
              !Number.isFinite(item.width) ||
              !Number.isFinite(item.height)
            )
          ) {
            setError(`Enter positive width and height values for “${item.alt_text || "video"}”, or leave both empty.`);
            return;
          }
          const input = item.videoInput.trim();
          if (videoProvider === "google_drive" || input) {
            videoId = getGoogleDriveFileId(input || videoId || "");
            if (!videoId) throw new Error(`Invalid Google Drive video link for “${item.alt_text || "video"}”.`);
            videoProvider = "google_drive";
            mediaPath = `google-drive:${videoId}`;
          }
          if (item.thumbnailFile) {
            const path = `${cleanSlug}/video-thumbnail-${Date.now()}-${i}-${safeFileName(item.thumbnailFile.name)}`;
            const { error: uploadErr } = await supabase.storage
              .from(BUCKET)
              .upload(path, item.thumbnailFile, { upsert: false, contentType: item.thumbnailFile.type });
            if (uploadErr) throw new Error(`Video thumbnail upload failed: ${uploadErr.message}`);
            thumbnailPath = path;
          }
        }
        const videoPreview = thumbnailPath ? storageUrl(thumbnailPath) : "";
        finalGallery.push({
          ...item,
          media_path: mediaPath,
          media_type: item.media_type,
          video_provider: videoProvider,
          video_id: videoId,
          videoInput: videoProvider === "google_drive" ? videoId || "" : item.videoInput,
          thumbnail_path: thumbnailPath,
          thumbnailFile: undefined,
          thumbnailPreviewUrl: item.media_type === "video" ? videoPreview : "",
          previewUrl: item.media_type === "video" ? videoPreview : storageUrl(mediaPath),
          file: undefined,
        });
      }

      let customCoverPath = coverPath;
      if (!coverMediaUid && coverFile) {
        const path = `${cleanSlug}/cover-${Date.now()}-${safeFileName(coverFile.name)}`;
        const { error: uploadErr } = await supabase.storage
          .from(BUCKET)
          .upload(path, coverFile, { upsert: false, contentType: coverFile.type });
        if (uploadErr) throw new Error(`Cover upload failed: ${uploadErr.message}`);
        customCoverPath = path;
      }
      const finalCoverPath =
        resolveProjectCoverPath(finalGallery, coverMediaUid, customCoverPath) || "";
      if (!finalCoverPath) throw new Error("Choose a project cover before saving.");

      const selectedCover = coverMediaUid
        ? finalGallery.find((item) => item.uid === coverMediaUid)
        : undefined;

      // 2. Upsert project record.
      const payload = {
        title: cleanTitle,
        slug: cleanSlug,
        category,
        short_description: cleanShort,
        description: description.trim() || null,
        client: client.trim() || null,
        project_year: yearNum,
        role: role.trim() || null,
        tools,
        cover_image_path: finalCoverPath,
        cover_image_width: selectedCover?.width ?? coverWidth,
        cover_image_height: selectedCover?.height ?? coverHeight,
        video_url: videoUrl.trim() || null,
        external_platform: cleanExternalUrl ? externalPlatform : null,
        external_url: cleanExternalUrl || null,
        external_label: cleanExternalUrl ? externalLabel.trim() || null : null,
        display_size: displaySize,
        featured,
        published: targetPublished,
        sort_order: orderNum,
      };

      let projectId = initialProject?.id;
      if (isEditing && projectId) {
        const { error: updateErr } = await supabase
          .from("projects")
          .update(payload)
          .eq("id", projectId);
        if (updateErr) throw updateErr;
      } else {
        const { data: inserted, error: insertErr } = await supabase
          .from("projects")
          .insert(payload)
          .select("id")
          .single();
        if (insertErr) throw insertErr;
        projectId = inserted.id;
      }

      // 3. Sync project_media (delete removed, then replace cleanly in order).
      if (projectId) {
        const { error: delMediaErr } = await supabase
          .from("project_media")
          .delete()
          .eq("project_id", projectId);
        if (delMediaErr) throw delMediaErr;

        if (finalGallery.length > 0) {
          const mediaRows = finalGallery.map((g, idx) => ({
            project_id: projectId,
            media_path: g.media_path,
            media_type: g.media_type,
            alt_text: g.alt_text.trim(),
            caption: g.caption.trim() || null,
            sort_order: idx,
            width: g.width,
            height: g.height,
            video_provider: g.media_type === "video" ? g.video_provider : null,
            video_id: g.media_type === "video" ? g.video_id : null,
            thumbnail_path: g.media_type === "video" ? g.thumbnail_path : null,
          }));
          const { error: insMediaErr } = await supabase.from("project_media").insert(mediaRows);
          if (insMediaErr) throw insMediaErr;
        }
      }

      // 4. Clean up obsolete files without deleting media still referenced by this project.
      const referencedMediaPaths = new Set(
        finalGallery.flatMap((item) => [item.media_path, item.thumbnail_path || ""])
      );
      const pathsToRemove = [...removedStoragePaths, initialProject?.cover_image_path || ""]
        .filter(isStoragePath)
        .filter((path, index, paths) =>
          path !== finalCoverPath &&
          !referencedMediaPaths.has(path) &&
          paths.indexOf(path) === index
        );
      if (pathsToRemove.length > 0) {
        await supabase.storage
          .from(BUCKET)
          .remove(pathsToRemove)
          .catch(() => {});
      }
      setRemovedStoragePaths([]);

      setCoverPath(coverMediaUid ? "" : finalCoverPath);
      setCoverFile(null);
      setCoverPreview(coverMediaUid ? "" : storageUrl(finalCoverPath));
      setGallery(finalGallery);
      setSlug(cleanSlug);
      setPublished(targetPublished);

      // 6. Revalidate public portfolio cache
      await fetch("/api/admin/revalidate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: cleanSlug }),
      }).catch(() => {});

      if (!isEditing && projectId) {
        router.replace(`/admin/projects/${projectId}?saved=1`);
        router.refresh();
        return;
      }

      setSuccess(
        targetPublished
          ? "Project saved and published to the portfolio."
          : "Project saved as a draft."
      );
      router.refresh();
    } catch (err) {
      const msg =
        err && typeof err === "object" && "message" in err
          ? String((err as { message: string }).message)
          : "Failed to save project.";
      if (msg.toLowerCase().includes("duplicate") || msg.toLowerCase().includes("unique")) {
        setError("A project with this URL slug already exists. Please choose a different slug.");
      } else {
        setError(msg);
      }
    } finally {
      setSaving(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    saveProject();
  }

  const selectedCoverItem = gallery.find((item) => item.uid === coverMediaUid);
  const selectedCoverPreview = selectedCoverItem
    ? selectedCoverItem.media_type === "video"
      ? selectedCoverItem.thumbnailPreviewUrl
      : selectedCoverItem.previewUrl
    : "";

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-12 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[var(--border)]">
        <div>
          <Link
            href="/admin/projects"
            className="text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--muted)] hover:text-[var(--foreground)]"
          >
            ← All projects
          </Link>
          <h1 className="mt-3 font-editorial text-4xl sm:text-5xl tracking-[-0.02em] leading-none">
            {isEditing ? (
              <>
                Edit <em className="italic">project.</em>
              </>
            ) : (
              <>
                New <em className="italic">project.</em>
              </>
            )}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {isEditing && published && slug && (
            <Link
              href={`/work/${slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="group btn-interactive btn-secondary inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] px-4 py-2.5 text-xs font-mono uppercase tracking-[0.12em]"
            >
              <span>View live</span>
              <TbArrowUpRight className="btn-arrow w-3.5 h-3.5" strokeWidth={1.75} />
            </Link>
          )}
          <button
            type="button"
            disabled={saving}
            onClick={() => saveProject(false)}
            className="btn-interactive btn-secondary rounded-full border border-[var(--border)] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] disabled:opacity-60"
          >
            Save draft
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => saveProject(true)}
            className="btn-interactive btn-primary rounded-full bg-[var(--button-bg)] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[var(--button-fg)] disabled:opacity-60"
          >
            {saving ? "Saving…" : published ? "Save & keep published" : "Publish"}
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-[16px] p-4 border border-red-500/40 bg-red-500/5 text-sm text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      {success && (
        <div role="status" className="rounded-[16px] p-4 border border-[var(--success)]/40 bg-[var(--surface)] text-sm text-[var(--foreground)]">
          {success}
        </div>
      )}

      {/* 1. Project Information */}
      <section className="space-y-6">
        <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--accent)]">
          01 — Project information
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="title" className={labelCls}>Project title *</label>
            <input
              id="title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Kigali Film Festival Identity"
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="slug" className={labelCls}>URL slug *</label>
            <input
              id="slug"
              type="text"
              required
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value.toLowerCase());
              }}
              placeholder="kigali-film-festival"
              className={`${inputCls} font-mono`}
            />
            <p className="mt-1.5 text-[11px] font-mono text-[var(--muted)]">
              Public URL: /work/{slug || "project-slug"}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label htmlFor="category" className={labelCls}>Category *</label>
            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputCls}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="client" className={labelCls}>Client (optional)</label>
            <input
              id="client"
              type="text"
              value={client}
              onChange={(e) => setClient(e.target.value)}
              placeholder="Client or brand name"
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="year" className={labelCls}>Project year (optional)</label>
            <input
              id="year"
              type="number"
              min={1990}
              max={2100}
              value={projectYear}
              onChange={(e) => setProjectYear(e.target.value)}
              placeholder="2026"
              className={inputCls}
            />
          </div>
        </div>

        <div>
          <label htmlFor="short_description" className={labelCls}>Short description *</label>
          <input
            id="short_description"
            type="text"
            required
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            placeholder="One concise sentence shown on cards and the project header."
            className={inputCls}
          />
        </div>

        <div>
          <label htmlFor="description" className={labelCls}>Full project description (optional)</label>
          <textarea
            id="description"
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Longer overview, context, or creative notes for the project detail page."
            className={`${inputCls} resize-y`}
          />
        </div>

          <div>
            <label htmlFor="role" className={labelCls}>My role (optional)</label>
            <input
              id="role"
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. Brand identity, art direction, motion"
              className={inputCls}
            />
          </div>

          <div>
            <p className={labelCls}>Tools used (optional)</p>
            <div className="flex flex-wrap gap-2">
              {KNOWN_TOOLS.map((tool) => {
                const selected = tools.some((t) => t.toLowerCase() === tool.name.toLowerCase());
                return (
                  <button
                    key={tool.name}
                    type="button"
                    aria-pressed={selected}
                    onClick={() =>
                      setTools((prev) =>
                        selected
                          ? prev.filter((t) => t.toLowerCase() !== tool.name.toLowerCase())
                          : [...prev, tool.name]
                      )
                    }
                    className={`btn-interactive min-h-0 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-mono border transition-colors ${
                      selected
                        ? "btn-primary border-[var(--button-bg)] bg-[var(--button-bg)] text-[var(--button-fg)]"
                        : "btn-secondary border-[var(--border)] bg-[var(--background)] text-[var(--foreground)]"
                    }`}
                  >
                    <ToolIcon name={tool.name} />
                    <span>{tool.name}</span>
                  </button>
                );
              })}
            </div>

            {tools.some((t) => !KNOWN_TOOLS.some((k) => k.name.toLowerCase() === t.toLowerCase())) && (
              <div className="mt-3 flex flex-wrap gap-2">
                {tools
                  .filter((t) => !KNOWN_TOOLS.some((k) => k.name.toLowerCase() === t.toLowerCase()))
                  .map((custom) => (
                    <button
                      key={custom}
                      type="button"
                      onClick={() => setTools((prev) => prev.filter((t) => t !== custom))}
                      className="btn-interactive btn-primary min-h-0 inline-flex items-center gap-2 rounded-full border border-[var(--button-bg)] bg-[var(--button-bg)] px-3 py-1.5 text-[11px] font-mono text-[var(--button-fg)]"
                      title="Click to remove"
                    >
                      <ToolIcon name={custom} />
                      <span>{custom} ×</span>
                    </button>
                  ))}
              </div>
            )}

            <div className="mt-3 flex gap-2 max-w-sm">
              <input
                type="text"
                value={customTool}
                onChange={(e) => setCustomTool(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    const next = customTool.trim();
                    if (next && !tools.some((t) => t.toLowerCase() === next.toLowerCase())) {
                      setTools((prev) => [...prev, next]);
                    }
                    setCustomTool("");
                  }
                }}
                placeholder="Add another tool…"
                aria-label="Add custom tool"
                className={inputCls}
              />
              <button
                type="button"
                onClick={() => {
                  const next = customTool.trim();
                  if (next && !tools.some((t) => t.toLowerCase() === next.toLowerCase())) {
                    setTools((prev) => [...prev, next]);
                  }
                  setCustomTool("");
                }}
                className="btn-interactive btn-secondary shrink-0 rounded-full border border-[var(--border)] px-4 py-2 text-xs font-mono uppercase tracking-[0.12em]"
              >
                Add
              </button>
            </div>
          </div>
      </section>

      {/* 2. Project Media */}
      <section className="space-y-8 pt-8 border-t border-[var(--border)]">
        <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--accent)]">
          02 — Project media
        </h2>

        {/* Cover image */}
        <div>
          <p className={labelCls}>Project cover *</p>
          {selectedCoverItem ? (
            <div className="space-y-3 rounded-[18px] border border-[var(--border)] bg-[var(--surface)] p-4">
              <div className="relative max-w-xl aspect-[16/10] overflow-hidden rounded-[12px] border border-[var(--border)] bg-[var(--background)]">
                {selectedCoverPreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={selectedCoverPreview} alt={`Project cover: ${selectedCoverItem.alt_text || title}`} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-[var(--muted)]">
                    Video thumbnail needed
                  </div>
                )}
              </div>
              <p className="text-xs text-[var(--muted)]">
                Using {selectedCoverItem.media_type === "video" ? "this video’s saved thumbnail" : "this gallery image"} as the project cover.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCoverMediaUid("");
                  setCoverWidth(initialProject?.cover_image_width ?? null);
                  setCoverHeight(initialProject?.cover_image_height ?? null);
                }}
                className="btn-interactive btn-secondary inline-flex min-h-11 items-center rounded-full border border-[var(--border)] px-4 py-2 text-xs font-mono uppercase tracking-[0.12em]"
              >
                Choose a separate cover image
              </button>
            </div>
          ) : coverPreview ? (
            <div className="rounded-[18px] border border-[var(--border)] bg-[var(--surface)] p-4 space-y-4">
              <div className="relative max-w-xl aspect-[16/10] rounded-[12px] bg-[var(--background)] overflow-hidden border border-[var(--border)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={coverPreview} alt="Cover preview" className="w-full h-full object-cover" />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <label className="btn-interactive btn-secondary inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] px-4 py-2 text-xs font-mono uppercase tracking-[0.12em]">
                  Replace cover
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                    className="sr-only"
                    onChange={(e) => handleCoverSelect(e.target.files?.[0])}
                  />
                </label>
                <button
                  type="button"
                  onClick={handleCoverRemove}
                  className="btn-interactive inline-flex min-h-11 items-center rounded-full border border-[var(--border)] px-4 py-2 text-xs font-mono uppercase tracking-[0.12em] text-red-600 hover:border-red-500 dark:text-red-400"
                >
                  Remove
                </button>
                {coverWidth && coverHeight && (
                  <span className="text-[11px] font-mono text-[var(--muted)]">
                    {coverWidth} × {coverHeight}px
                  </span>
                )}
              </div>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center gap-2 rounded-[18px] py-12 px-6 border border-dashed border-[var(--border)] bg-[var(--surface)] cursor-pointer hover:border-[var(--accent)] transition-colors">
              <TbPhoto className="w-7 h-7 text-[var(--muted)]" strokeWidth={1.5} />
              <span className="text-sm text-[var(--foreground)]">Click to upload a project cover image</span>
              <span className="text-xs font-mono text-[var(--muted)]">
                Stored in Supabase Storage (`portfolio-projects`)
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                className="sr-only"
                onChange={(e) => handleCoverSelect(e.target.files?.[0])}
              />
            </label>
          )}
          {gallery.length > 0 && !selectedCoverItem && (
            <p className="mt-2 text-xs text-[var(--muted)]">
              You can also choose any gallery image or video thumbnail as the project cover below.
            </p>
          )}
        </div>

        {/* Video URL */}
        <div>
          <label htmlFor="video_url" className={labelCls}>Optional video URL (mp4, YouTube or Vimeo)</label>
          <input
            id="video_url"
            type="url"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            placeholder="https://youtu.be/... or https://vimeo.com/..."
            className={inputCls}
          />
        </div>

        {/* Mixed image and video gallery */}
        <div className="space-y-5">
          <div>
            <p className={labelCls}>Project gallery (optional)</p>
            <p className="text-xs text-[var(--muted)]">
              Add images and Google Drive videos, then reorder them together for the project page.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <label className="btn-interactive btn-secondary inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-xs font-mono uppercase tracking-[0.12em]">
              <TbPhoto className="h-4 w-4" aria-hidden="true" />
              Add images
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                className="sr-only"
                onChange={(e) => {
                  handleGalleryAdd(e.target.files);
                  e.target.value = "";
                }}
              />
            </label>
          </div>

          <div className="space-y-4 rounded-[18px] border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
            <div className="flex items-center gap-2">
              <TbVideo className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              <p className="text-sm font-medium">Add a Google Drive video</p>
            </div>
            <p className="text-xs leading-relaxed text-[var(--muted)]">
              Set the Drive file to <strong>Anyone with the link – Viewer</strong>. Public access cannot be
              verified until the embedded player is opened.
            </p>
            <label className="flex items-start gap-2 text-xs text-[var(--foreground)]">
              <input
                type="checkbox"
                checked={driveSharingConfirmed}
                onChange={(e) => setDriveSharingConfirmed(e.target.checked)}
                className="mt-0.5 accent-[var(--accent)]"
              />
              I have set this video to Anyone with the link – Viewer.
            </label>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <label htmlFor="drive_video_url" className={labelCls}>Google Drive sharing URL or file ID *</label>
                <input
                  id="drive_video_url"
                  type="text"
                  value={driveUrl}
                  onChange={(e) => setDriveUrl(e.target.value)}
                  placeholder="https://drive.google.com/file/d/…/view"
                  className={inputCls}
                />
              </div>
              <div>
                <label htmlFor="drive_video_title" className={labelCls}>Video title *</label>
                <input
                  id="drive_video_title"
                  type="text"
                  value={driveTitle}
                  onChange={(e) => setDriveTitle(e.target.value)}
                  placeholder="Project film"
                  className={inputCls}
                />
              </div>
              <div>
                <label htmlFor="drive_video_caption" className={labelCls}>Description or caption</label>
                <input
                  id="drive_video_caption"
                  type="text"
                  value={driveCaption}
                  onChange={(e) => setDriveCaption(e.target.value)}
                  placeholder="Optional caption"
                  className={inputCls}
                />
              </div>
              <div className="flex flex-wrap items-end gap-3">
                <label className="btn-interactive btn-secondary inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] px-4 py-2 text-xs font-mono uppercase tracking-[0.12em]">
                  {driveThumbnailFile ? "Replace thumbnail" : "Choose fallback thumbnail"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                    className="sr-only"
                    onChange={(e) => {
                      handleDriveThumbnailSelect(e.target.files?.[0]);
                      e.target.value = "";
                    }}
                  />
                </label>
                {driveThumbnailPreview && (
                  <div className="flex items-center gap-2">
                    <div className="relative h-12 w-20 overflow-hidden rounded-[10px] border border-[var(--border)]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={driveThumbnailPreview} alt="Selected video thumbnail preview" className="h-full w-full object-cover" />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (driveThumbnailPreview.startsWith("blob:")) URL.revokeObjectURL(driveThumbnailPreview);
                        setDriveThumbnailFile(null);
                        setDriveThumbnailPreview("");
                      }}
                      className="text-[10px] font-mono uppercase tracking-[0.1em] text-[var(--muted)] underline underline-offset-4"
                    >
                      Clear
                    </button>
                  </div>
                )}
              </div>
              <p className="text-xs leading-relaxed text-[var(--muted)] md:col-span-2">
                The editor will try to fetch and optimize Drive’s thumbnail automatically. This optional image is
                the video’s single thumbnail source; if selected as the project cover, the same saved image is reused.
                Drive’s embedded player is cross-origin, so frames cannot be captured directly here.
              </p>
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={addDriveVideo}
                  disabled={generatingDriveThumbnail}
                  className="btn-interactive btn-primary inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[var(--button-bg)] px-5 py-2 text-xs font-mono uppercase tracking-[0.12em] text-[var(--button-fg)]"
                >
                  {generatingDriveThumbnail ? "Fetching thumbnail…" : "Add video to gallery"}
                </button>
              </div>
            </div>
          </div>

          {gallery.length > 0 && (
            <ul className="space-y-4">
              {gallery.map((item, idx) => {
                const isVideo = item.media_type === "video";
                const driveFileId = isVideo
                  ? getGoogleDriveFileId(item.videoInput || item.video_id || "")
                  : null;
                const drivePreviewUrl = driveFileId ? googleDrivePreviewUrl(driveFileId) : null;
                return (
                  <li
                    key={item.uid}
                    className="grid grid-cols-1 items-start gap-4 rounded-[18px] border border-[var(--border)] bg-[var(--surface)] p-4 md:grid-cols-12"
                  >
                    <div className="md:col-span-3">
                      <div className="relative aspect-[4/3] overflow-hidden rounded-[12px] border border-[var(--border)] bg-[var(--background)]">
                        {item.previewUrl ? (
                          <>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={item.previewUrl} alt={isVideo ? "" : item.alt_text || "Gallery preview"} className="h-full w-full object-cover" />
                            {isVideo && (
                              <span className="absolute inset-0 flex items-center justify-center bg-black/20 text-xs font-mono uppercase tracking-[0.12em] text-white">
                                Video
                              </span>
                            )}
                          </>
                        ) : (
                          <div className="flex h-full items-center justify-center text-[var(--muted)]">
                            <TbVideo className="h-8 w-8" aria-hidden="true" />
                          </div>
                        )}
                      </div>
                      <div className="mt-2 flex items-center justify-between text-[10px] font-mono uppercase text-[var(--muted)]">
                        <span>#{idx + 1} · {isVideo ? "Video" : "Image"}</span>
                        {item.width && item.height && <span>{item.width}×{item.height}</span>}
                      </div>
                    </div>

                    <div className="space-y-3 md:col-span-7">
                      {isVideo && (
                        <div>
                          <label htmlFor={`video-source-${item.uid}`} className={labelCls}>
                            Google Drive URL or file ID
                          </label>
                          <input
                            id={`video-source-${item.uid}`}
                            type="text"
                            value={item.videoInput}
                            onChange={(e) =>
                              setGallery((prev) =>
                                prev.map((g) => (g.uid === item.uid ? { ...g, videoInput: e.target.value } : g))
                              )
                            }
                            placeholder="Paste a sharing link or file ID to add/replace"
                            className={inputCls}
                          />
                          {item.video_provider !== "google_drive" && item.media_path && (
                            <p className="mt-1 text-[11px] text-[var(--muted)]">Existing non-Drive video source will be preserved unless replaced.</p>
                          )}
                        </div>
                      )}
                      <div>
                        <label htmlFor={`media-title-${item.uid}`} className={labelCls}>
                          {isVideo ? "Video title" : "Alt text"}
                        </label>
                        <input
                          id={`media-title-${item.uid}`}
                          type="text"
                          value={item.alt_text}
                          onChange={(e) =>
                            setGallery((prev) =>
                              prev.map((g) => (g.uid === item.uid ? { ...g, alt_text: e.target.value } : g))
                            )
                          }
                          placeholder={isVideo ? "Describe this video" : "Describe this image for accessibility"}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label htmlFor={`media-caption-${item.uid}`} className={labelCls}>Caption (optional)</label>
                        <input
                          id={`media-caption-${item.uid}`}
                          type="text"
                          value={item.caption}
                          onChange={(e) =>
                            setGallery((prev) =>
                              prev.map((g) => (g.uid === item.uid ? { ...g, caption: e.target.value } : g))
                            )
                          }
                          placeholder="Optional caption shown below the media"
                          className={inputCls}
                        />
                      </div>
                      {isVideo && (
                        <div>
                          <p className={labelCls}>Video aspect dimensions</p>
                          <p className="mb-2 text-[11px] text-[var(--muted)]">
                            Thumbnail dimensions are filled automatically; adjust these values if the video ratio differs.
                          </p>
                          <div className="grid grid-cols-2 gap-3">
                            <label className="text-[10px] font-mono uppercase tracking-[0.1em] text-[var(--muted)]">
                              Width
                              <input
                                type="number"
                                min="1"
                                value={item.width ?? ""}
                                onChange={(e) =>
                                  setGallery((prev) =>
                                    prev.map((g) =>
                                      g.uid === item.uid
                                        ? { ...g, width: e.target.value ? Number(e.target.value) : null }
                                        : g
                                    )
                                  )
                                }
                                className={`${inputCls} mt-1`}
                              />
                            </label>
                            <label className="text-[10px] font-mono uppercase tracking-[0.1em] text-[var(--muted)]">
                              Height
                              <input
                                type="number"
                                min="1"
                                value={item.height ?? ""}
                                onChange={(e) =>
                                  setGallery((prev) =>
                                    prev.map((g) =>
                                      g.uid === item.uid
                                        ? { ...g, height: e.target.value ? Number(e.target.value) : null }
                                        : g
                                    )
                                  )
                                }
                                className={`${inputCls} mt-1`}
                              />
                            </label>
                          </div>
                        </div>
                      )}
                      {isVideo && (
                        <div className="flex flex-wrap items-center gap-3">
                          <label className="btn-interactive btn-secondary inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] px-4 py-2 text-[10px] font-mono uppercase tracking-[0.1em]">
                            Choose thumbnail image
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                              className="sr-only"
                              onChange={(e) => {
                                void handleGalleryThumbnailSelect(item.uid, e.target.files?.[0]);
                                e.target.value = "";
                              }}
                            />
                          </label>
                          {driveFileId && (
                            <button
                              type="button"
                              disabled={regeneratingVideoUid === item.uid}
                              onClick={() => regenerateDriveThumbnail(item.uid, driveFileId)}
                              className="btn-interactive btn-secondary inline-flex min-h-11 items-center justify-center rounded-full border border-[var(--border)] px-4 py-2 text-[10px] font-mono uppercase tracking-[0.1em] disabled:opacity-50"
                            >
                              {regeneratingVideoUid === item.uid ? "Fetching…" : "Regenerate from Drive"}
                            </button>
                          )}
                        </div>
                      )}
                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          aria-pressed={coverMediaUid === item.uid}
                          disabled={isVideo && !item.thumbnail_path && !item.thumbnailFile}
                          onClick={() => selectGalleryCover(item.uid)}
                          className="btn-interactive btn-secondary inline-flex min-h-11 items-center justify-center rounded-full border border-[var(--border)] px-4 py-2 text-[10px] font-mono uppercase tracking-[0.1em] disabled:opacity-40"
                        >
                          {coverMediaUid === item.uid ? "Project cover selected" : "Set as project cover"}
                        </button>
                        {isVideo && drivePreviewUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewVideoUid((current) => current === item.uid ? null : item.uid)
                            }
                            className="btn-interactive btn-secondary inline-flex min-h-11 items-center justify-center rounded-full border border-[var(--border)] px-4 py-2 text-[10px] font-mono uppercase tracking-[0.1em]"
                          >
                            {previewVideoUid === item.uid ? "Hide preview" : "Preview and seek"}
                          </button>
                        )}
                      </div>
                      {isVideo && previewVideoUid === item.uid && drivePreviewUrl && (
                        <div className="space-y-2">
                          <VideoPlayer
                            url={drivePreviewUrl}
                            title={item.alt_text || "Google Drive video preview"}
                            poster={item.thumbnailPreviewUrl || undefined}
                            width={item.width ?? undefined}
                            height={item.height ?? undefined}
                          />
                          <p className="text-xs text-[var(--muted)]">
                            To use a particular frame, save a still from the preview and choose it above. The
                            cross-origin Drive player does not allow this page to capture frames directly.
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 md:col-span-2 md:flex-col md:items-end">
                      <div className="flex gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveGalleryItem(idx, -1)}
                          aria-label={`Move ${isVideo ? "video" : "image"} up`}
                          className="icon-circle inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--background)] disabled:opacity-30"
                        >
                          <TbArrowUp className="h-3.5 w-3.5" strokeWidth={1.75} />
                        </button>
                        <button
                          type="button"
                          disabled={idx === gallery.length - 1}
                          onClick={() => moveGalleryItem(idx, 1)}
                          aria-label={`Move ${isVideo ? "video" : "image"} down`}
                          className="icon-circle inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--background)] disabled:opacity-30"
                        >
                          <TbArrowDown className="h-3.5 w-3.5" strokeWidth={1.75} />
                        </button>
                      </div>
                      {!isVideo && (
                        <label className="btn-interactive btn-secondary inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-1.5 text-[10px] font-mono uppercase tracking-[0.1em]">
                          Replace image
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                            className="sr-only"
                            onChange={(e) => {
                              handleGalleryReplace(item.uid, e.target.files?.[0]);
                              e.target.value = "";
                            }}
                          />
                        </label>
                      )}
                      <button
                        type="button"
                        onClick={() => handleGalleryRemove(item.uid)}
                        aria-label={`Remove gallery ${isVideo ? "video" : "image"}`}
                        className="btn-interactive inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--background)] text-red-600 hover:border-red-500 dark:text-red-400"
                      >
                        <TbTrash className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      {/* 3. External Reference */}
      <section className="space-y-6 pt-8 border-t border-[var(--border)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--accent)]">
              03 — External reference (optional)
            </h2>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Link to the original published post or Reel (for example, an Instagram post or Reel).
            </p>
          </div>
          {externalUrl && (
            <button
              type="button"
              onClick={() => {
                setExternalUrl("");
                setExternalLabel("");
              }}
              className="btn-interactive inline-flex min-h-11 items-center rounded-full border border-[var(--border)] px-4 py-1.5 text-[11px] font-mono uppercase tracking-[0.12em] text-[var(--muted)] transition-colors hover:border-red-500 hover:text-red-600"
            >
              Remove reference
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <div className="md:col-span-3">
            <label htmlFor="external_platform" className={labelCls}>Platform</label>
            <select
              id="external_platform"
              value={externalPlatform}
              onChange={(e) => setExternalPlatform(e.target.value)}
              className={inputCls}
            >
              <option value="Instagram">Instagram</option>
              <option value="Behance">Behance</option>
              <option value="YouTube">YouTube</option>
              <option value="Vimeo">Vimeo</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="md:col-span-5">
            <label htmlFor="external_url" className={labelCls}>Publication URL</label>
            <input
              id="external_url"
              type="url"
              value={externalUrl}
              onChange={(e) => setExternalUrl(e.target.value)}
              placeholder="https://www.instagram.com/p/..."
              className={inputCls}
            />
          </div>

          <div className="md:col-span-4">
            <label htmlFor="external_label" className={labelCls}>Custom label (optional)</label>
            <input
              id="external_label"
              type="text"
              value={externalLabel}
              onChange={(e) => setExternalLabel(e.target.value)}
              placeholder="View original post"
              className={inputCls}
            />
          </div>
        </div>
      </section>

      {/* 4. Publishing Options */}
      <section className="space-y-6 pt-8 border-t border-[var(--border)]">
        <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--accent)]">
          04 — Publishing options
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 items-start">
          <label className="flex items-start gap-3 rounded-[18px] p-4 border border-[var(--border)] bg-[var(--surface)] cursor-pointer transition-colors hover:border-[var(--foreground)]/30">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="mt-1 h-4 w-4 accent-[var(--accent)]"
            />
            <span>
              <span className="block text-sm font-medium">Published</span>
              <span className="block text-xs text-[var(--muted)] mt-0.5">
                Visible on the public Work page and its own URL.
              </span>
            </span>
          </label>

          <label className="flex items-start gap-3 rounded-[18px] p-4 border border-[var(--border)] bg-[var(--surface)] cursor-pointer transition-colors hover:border-[var(--foreground)]/30">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="mt-1 h-4 w-4 accent-[var(--accent)]"
            />
            <span>
              <span className="block text-sm font-medium">Feature on homepage</span>
              <span className="block text-xs text-[var(--muted)] mt-0.5">
                Prioritized in the Selected Work section (when published).
              </span>
            </span>
          </label>

          <div className="rounded-[18px] p-4 border border-[var(--border)] bg-[var(--surface)]">
            <label htmlFor="display_size" className={labelCls}>Work gallery size</label>
            <select
              id="display_size"
              value={displaySize}
              onChange={(e) => setDisplaySize(e.target.value === "featured" ? "featured" : "auto")}
              className={inputCls}
            >
              <option value="auto">Auto — natural dimensions</option>
              <option value="featured">Featured — larger preview</option>
            </select>
            <p className="mt-1 text-[11px] text-[var(--muted)]">
              Featured spans the gallery without cropping the media.
            </p>
          </div>

          <div className="rounded-[18px] p-4 border border-[var(--border)] bg-[var(--surface)]">
            <label htmlFor="sort_order" className={labelCls}>Display order</label>
            <input
              id="sort_order"
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className={inputCls}
            />
            <p className="mt-1 text-[11px] text-[var(--muted)]">Lower numbers appear first.</p>
          </div>
        </div>
      </section>

      {/* Bottom Save Bar */}
      <div className="pt-8 border-t border-[var(--border)] flex flex-wrap items-center justify-end gap-3">
        <button
          type="button"
          disabled={saving}
          onClick={() => saveProject(false)}
          className="btn-interactive btn-secondary rounded-full border border-[var(--border)] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] disabled:opacity-60"
        >
          Save as draft
        </button>
        <button
          type="submit"
          disabled={saving}
          className="btn-interactive btn-primary rounded-full bg-[var(--button-bg)] px-8 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[var(--button-fg)] disabled:opacity-60"
        >
          {saving ? "Saving…" : published ? "Save & publish" : "Save project"}
        </button>
      </div>
    </form>
  );
}
