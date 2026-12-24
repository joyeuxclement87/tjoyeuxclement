const GOOGLE_DRIVE_FILE_ID = /^[A-Za-z0-9_-]{10,200}$/;

export function isGoogleDriveFileId(value: string): boolean {
  const match = GOOGLE_DRIVE_FILE_ID.exec(value);
  return match?.[0] === value;
}

export function getGoogleDriveFileId(input: string): string | null {
  const value = input.trim();
  if (isGoogleDriveFileId(value)) return value;

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }

  if (
    url.protocol !== "https:" ||
    url.port ||
    url.username ||
    url.password ||
    url.hostname.toLowerCase().replace(/^www\./, "") !== "drive.google.com"
  ) {
    return null;
  }

  const pathMatch = url.pathname.match(/^\/file\/d\/([^/]+)(?:\/|$)/);
  const id =
    pathMatch?.[1] ||
    (url.pathname === "/open" || url.pathname === "/uc" ? url.searchParams.get("id") || "" : "");
  return isGoogleDriveFileId(id) ? id : null;
}

export function googleDrivePreviewUrl(fileId: string): string | null {
  if (!isGoogleDriveFileId(fileId)) return null;
  return `https://drive.google.com/file/d/${fileId}/preview`;
}
