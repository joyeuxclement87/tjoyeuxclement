export interface ProjectCoverCandidate {
  uid: string;
  media_type: "image" | "video";
  media_path: string;
  thumbnail_path?: string | null;
}

export function resolveProjectCoverPath(
  media: ProjectCoverCandidate[],
  selectedUid: string,
  customCoverPath: string
): string | null {
  if (!selectedUid) return customCoverPath || null;
  const selected = media.find((item) => item.uid === selectedUid);
  if (!selected) return null;
  return selected.media_type === "video"
    ? selected.thumbnail_path || null
    : selected.media_path || null;
}
