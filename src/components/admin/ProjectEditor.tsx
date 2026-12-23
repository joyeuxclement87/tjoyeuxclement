'use client';

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  TbArrowUp,
  TbArrowDown,
  TbPhoto,
  TbTrash,
  TbArrowUpRight,
} from "react-icons/tb";
import { CATEGORIES, slugify } from "@/lib/project-utils";
import { KNOWN_TOOLS, ToolIcon } from "@/components/ui/ToolBadge";
import { BUCKET, storageUrl, type ProjectRow } from "@/lib/supabase";
import { createSupabaseBrowserClient } from "@/lib/supabase-browser";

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
  media_path: string; // existing storage path, or "" if pending file
  file?: File;
  previewUrl: string;
  alt_text: string;
  caption: string;
  width: number | null;
  height: number | null;
}

const labelCls =
  "block text-[11px] font-mono uppercase tracking-[0.12em] text-[var(--muted)] mb-2";
const inputCls =
  "w-full bg-[var(--background)] border border-[var(--border)] px-3.5 py-2.5 text-sm text-[var(--foreground)] placeholder:text-[var(--muted)]/60 outline-none focus:border-[var(--accent)] transition-colors";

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
  const [published, setPublished] = useState(Boolean(initialProject?.published));
  const [sortOrder, setSortOrder] = useState(String(initialProject?.sort_order ?? 0));

  // Cover image state
  const [coverPath, setCoverPath] = useState(initialProject?.cover_image_path || "");
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState(
    initialProject?.cover_image_path ? storageUrl(initialProject.cover_image_path) : ""
  );
  const [coverWidth, setCoverWidth] = useState<number | null>(
    initialProject?.cover_image_width ?? null
  );
  const [coverHeight, setCoverHeight] = useState<number | null>(
    initialProject?.cover_image_height ?? null
  );

  // Gallery state
  const [gallery, setGallery] = useState<GalleryDraft[]>(() =>
    [...(initialProject?.project_media ?? [])]
      .filter((m) => m.media_type === "image")
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
      .map((m) => ({
        uid: m.id,
        id: m.id,
        media_path: m.media_path,
        previewUrl: storageUrl(m.media_path),
        alt_text: m.alt_text || "",
        caption: m.caption || "",
        width: m.width ?? null,
        height: m.height ?? null,
      }))
  );
  const [removedStoragePaths, setRemovedStoragePaths] = useState<string[]>([]);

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
    if (coverPath && !coverFile) {
      setRemovedStoragePaths((prev) => [...prev, coverPath]);
    }
    const dims = await readImageDimensions(file);
    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
    setCoverWidth(dims.width);
    setCoverHeight(dims.height);
  }

  function handleCoverRemove() {
    if (coverPath && !coverFile) {
      setRemovedStoragePaths((prev) => [...prev, coverPath]);
    }
    setCoverFile(null);
    setCoverPath("");
    setCoverPreview("");
    setCoverWidth(null);
    setCoverHeight(null);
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
        media_path: "",
        file,
        previewUrl: URL.createObjectURL(file),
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
    setError(null);
    const err = validateImageFile(file);
    if (err) {
      setError(err);
      return;
    }
    const dims = await readImageDimensions(file);
    setGallery((prev) =>
      prev.map((item) => {
        if (item.uid !== uid) return item;
        if (item.media_path && !item.file) {
          setRemovedStoragePaths((r) => [...r, item.media_path]);
        }
        return {
          ...item,
          file,
          previewUrl: URL.createObjectURL(file),
          width: dims.width,
          height: dims.height,
        };
      })
    );
  }

  function handleGalleryRemove(uid: string) {
    const target = gallery.find((g) => g.uid === uid);
    if (target?.media_path && !target.file) {
      setRemovedStoragePaths((prev) => [...prev, target.media_path]);
    }
    setGallery((prev) => prev.filter((g) => g.uid !== uid));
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
    if (!coverPreview && !coverPath && !coverFile) {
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

    setSaving(true);
    try {
      const supabase = createSupabaseBrowserClient();

      // 1. Upload new cover image if selected
      let finalCoverPath = coverPath;
      if (coverFile) {
        const path = `${cleanSlug}/cover-${Date.now()}-${safeFileName(coverFile.name)}`;
        const { error: uploadErr } = await supabase.storage
          .from(BUCKET)
          .upload(path, coverFile, { upsert: false, contentType: coverFile.type });
        if (uploadErr) throw new Error(`Cover upload failed: ${uploadErr.message}`);
        finalCoverPath = path;
      }

      // 2. Upload any new/replaced gallery files
      const finalGallery: GalleryDraft[] = [];
      for (let i = 0; i < gallery.length; i++) {
        const item = gallery[i];
        let mediaPath = item.media_path;
        if (item.file) {
          const path = `${cleanSlug}/gallery-${Date.now()}-${i}-${safeFileName(item.file.name)}`;
          const { error: uploadErr } = await supabase.storage
            .from(BUCKET)
            .upload(path, item.file, { upsert: false, contentType: item.file.type });
          if (uploadErr) throw new Error(`Gallery upload failed: ${uploadErr.message}`);
          mediaPath = path;
        }
        finalGallery.push({ ...item, media_path: mediaPath, file: undefined });
      }

      // 3. Upsert project record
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
        cover_image_width: coverWidth,
        cover_image_height: coverHeight,
        video_url: videoUrl.trim() || null,
        external_platform: cleanExternalUrl ? externalPlatform : null,
        external_url: cleanExternalUrl || null,
        external_label: cleanExternalUrl ? externalLabel.trim() || null : null,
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

      // 4. Sync project_media (delete removed, then replace cleanly in order)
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
            media_type: "image" as const,
            alt_text: g.alt_text.trim(),
            caption: g.caption.trim() || null,
            sort_order: idx,
            width: g.width,
            height: g.height,
          }));
          const { error: insMediaErr } = await supabase.from("project_media").insert(mediaRows);
          if (insMediaErr) throw insMediaErr;
        }
      }

      // 5. Clean up replaced/removed storage files
      if (removedStoragePaths.length > 0) {
        await supabase.storage
          .from(BUCKET)
          .remove(removedStoragePaths.filter((p) => !/^https?:\/\//i.test(p)))
          .catch(() => {});
        setRemovedStoragePaths([]);
      }

      setCoverPath(finalCoverPath);
      setCoverFile(null);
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
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-mono uppercase tracking-[0.12em] border border-[var(--border)] hover:border-[var(--foreground)]"
            >
              <span>View live</span>
              <TbArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
            </Link>
          )}
          <button
            type="button"
            disabled={saving}
            onClick={() => saveProject(false)}
            className="px-5 py-2.5 rounded-full border border-[var(--border)] text-xs font-medium uppercase tracking-[0.14em] hover:border-[var(--foreground)] disabled:opacity-60"
          >
            Save draft
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => saveProject(true)}
            className="px-6 py-2.5 rounded-full bg-[var(--button-bg)] text-[var(--button-fg)] text-xs font-medium uppercase tracking-[0.14em] hover:opacity-85 disabled:opacity-60"
          >
            {saving ? "Saving…" : published ? "Save & keep published" : "Publish"}
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="p-4 border border-red-500/40 bg-red-500/5 text-sm text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      {success && (
        <div role="status" className="p-4 border border-[var(--success)]/40 bg-[var(--surface)] text-sm text-[var(--foreground)]">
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
                    className={`inline-flex items-center gap-2 px-3 py-1.5 text-[11px] font-mono border transition-colors ${
                      selected
                        ? "border-[var(--foreground)] bg-[var(--button-bg)] text-[var(--button-fg)]"
                        : "border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] hover:border-[var(--foreground)]"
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
                      className="inline-flex items-center gap-2 px-3 py-1.5 text-[11px] font-mono border border-[var(--foreground)] bg-[var(--button-bg)] text-[var(--button-fg)]"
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
                className="px-4 py-2 text-xs font-mono uppercase tracking-[0.12em] border border-[var(--border)] hover:border-[var(--foreground)] shrink-0"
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
          <p className={labelCls}>Cover image * (JPEG, PNG, WebP, AVIF, GIF · max 10 MB)</p>
          {coverPreview ? (
            <div className="border border-[var(--border)] bg-[var(--surface)] p-4 space-y-4">
              <div className="relative max-w-xl aspect-[16/10] bg-[var(--background)] overflow-hidden border border-[var(--border)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={coverPreview} alt="Cover preview" className="w-full h-full object-cover" />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <label className="cursor-pointer px-4 py-2 text-xs font-mono uppercase tracking-[0.12em] border border-[var(--border)] hover:border-[var(--foreground)]">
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
                  className="px-4 py-2 text-xs font-mono uppercase tracking-[0.12em] border border-[var(--border)] text-red-600 dark:text-red-400 hover:border-red-500"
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
            <label className="flex flex-col items-center justify-center gap-2 py-12 px-6 border border-dashed border-[var(--border)] bg-[var(--surface)] cursor-pointer hover:border-[var(--accent)] transition-colors">
              <TbPhoto className="w-7 h-7 text-[var(--muted)]" strokeWidth={1.5} />
              <span className="text-sm text-[var(--foreground)]">Click to upload cover image</span>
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

        {/* Gallery */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className={labelCls}>Gallery images (optional)</p>
              <p className="text-xs text-[var(--muted)]">
                Upload multiple images, add captions/alt text, and reorder how they appear on the project page.
              </p>
            </div>
            <label className="cursor-pointer px-4 py-2.5 text-xs font-mono uppercase tracking-[0.12em] border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--foreground)]">
              + Add gallery images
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

          {gallery.length > 0 && (
            <ul className="space-y-4">
              {gallery.map((item, idx) => (
                <li
                  key={item.uid}
                  className="p-4 border border-[var(--border)] bg-[var(--surface)] grid grid-cols-1 md:grid-cols-12 gap-4 items-start"
                >
                  <div className="md:col-span-3">
                    <div className="aspect-[4/3] bg-[var(--background)] border border-[var(--border)] overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.previewUrl} alt={item.alt_text || "Gallery preview"} className="w-full h-full object-cover" />
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[10px] font-mono text-[var(--muted)]">
                      <span>#{idx + 1}</span>
                      {item.width && item.height && (
                        <span>
                          {item.width}×{item.height}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="md:col-span-7 space-y-3">
                    <div>
                      <label className={labelCls}>Alt text</label>
                      <input
                        type="text"
                        value={item.alt_text}
                        onChange={(e) =>
                          setGallery((prev) =>
                            prev.map((g) => (g.uid === item.uid ? { ...g, alt_text: e.target.value } : g))
                          )
                        }
                        placeholder="Describe this image for accessibility"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Caption (optional)</label>
                      <input
                        type="text"
                        value={item.caption}
                        onChange={(e) =>
                          setGallery((prev) =>
                            prev.map((g) => (g.uid === item.uid ? { ...g, caption: e.target.value } : g))
                          )
                        }
                        placeholder="Optional caption shown below the image"
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div className="md:col-span-2 flex md:flex-col items-center md:items-end gap-2">
                    <div className="flex gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveGalleryItem(idx, -1)}
                        aria-label="Move image up"
                        className="p-2 border border-[var(--border)] bg-[var(--background)] disabled:opacity-30 hover:border-[var(--foreground)]"
                      >
                        <TbArrowUp className="w-3.5 h-3.5" strokeWidth={1.75} />
                      </button>
                      <button
                        type="button"
                        disabled={idx === gallery.length - 1}
                        onClick={() => moveGalleryItem(idx, 1)}
                        aria-label="Move image down"
                        className="p-2 border border-[var(--border)] bg-[var(--background)] disabled:opacity-30 hover:border-[var(--foreground)]"
                      >
                        <TbArrowDown className="w-3.5 h-3.5" strokeWidth={1.75} />
                      </button>
                    </div>

                    <label className="cursor-pointer px-3 py-1.5 text-[10px] font-mono uppercase tracking-[0.1em] border border-[var(--border)] bg-[var(--background)] hover:border-[var(--foreground)]">
                      Replace
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                        className="sr-only"
                        onChange={(e) => handleGalleryReplace(item.uid, e.target.files?.[0])}
                      />
                    </label>

                    <button
                      type="button"
                      onClick={() => handleGalleryRemove(item.uid)}
                      aria-label="Remove gallery image"
                      className="p-2 border border-[var(--border)] bg-[var(--background)] text-red-600 dark:text-red-400 hover:border-red-500"
                    >
                      <TbTrash className="w-3.5 h-3.5" strokeWidth={1.75} />
                    </button>
                  </div>
                </li>
              ))}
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
              className="px-3 py-1.5 text-[11px] font-mono uppercase tracking-[0.12em] border border-[var(--border)] text-[var(--muted)] hover:text-red-600 hover:border-red-500 transition-colors"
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

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-start">
          <label className="flex items-start gap-3 p-4 border border-[var(--border)] bg-[var(--surface)] cursor-pointer">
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

          <label className="flex items-start gap-3 p-4 border border-[var(--border)] bg-[var(--surface)] cursor-pointer">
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

          <div className="p-4 border border-[var(--border)] bg-[var(--surface)]">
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
          className="px-6 py-3 rounded-full border border-[var(--border)] text-xs font-medium uppercase tracking-[0.14em] hover:border-[var(--foreground)] disabled:opacity-60"
        >
          Save as draft
        </button>
        <button
          type="submit"
          disabled={saving}
          className="px-8 py-3 rounded-full bg-[var(--button-bg)] text-[var(--button-fg)] text-xs font-medium uppercase tracking-[0.14em] hover:opacity-85 disabled:opacity-60"
        >
          {saving ? "Saving…" : published ? "Save & publish" : "Save project"}
        </button>
      </div>
    </form>
  );
}
