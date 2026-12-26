export interface ProjectImage {
  url: string;
  alt?: string;
  width?: number;
  height?: number;
  caption?: string;
  sortOrder?: number;
}

export interface ProjectVideo {
  /** Direct video file or a supported embedded-video URL. */
  url: string;
  title?: string;
  caption?: string;
  thumbnail?: string;
  width?: number;
  height?: number;
  sortOrder?: number;
}

export interface ExperienceEntry {
  id: string;
  role: string;
  organization: string;
  period: string;
  location: string;
  description: string;
}

/**
 * Canonical project shape used by the whole site.
 * Supabase rows are mapped to this in src/lib/supabase.ts.
 */
export interface Project {
  slug: string;
  title: string;
  /** Short one-line description (used on cards). */
  line: string;
  /** Optional longer description for the project page. */
  description?: string;
  category?: string;
  displayCategory?: string;
  year?: string;
  /** Cover image URL. */
  image: string;
  imageAlt?: string;
  imageWidth?: number;
  imageHeight?: number;
  /** Additional images shown on the project page. */
  images?: ProjectImage[];
  videoUrl?: string;
  /** Additional videos shown in the gallery. */
  videos?: ProjectVideo[];
  /** Client or brand name. */
  client?: string;
  /** What you did on this project (short text). */
  role?: string;
  brief?: string;
  process?: string;
  deliverables?: string[];
  aspect?: string;
  type?: 'web' | 'pdf' | 'image' | 'branding' | 'poster' | 'logo' | 'video' | string;
  liveUrl?: string;
  caseStudyUrl?: string;
  externalPlatform?: string;
  externalUrl?: string;
  externalLabel?: string;
  tools?: string[];
  bgColor?: string;
  pdfUrl?: string;
  featured?: boolean;
  displaySize?: "auto" | "featured";
  /** Manual ordering (lower first). */
  sortOrder?: number;
  /** Unpublished projects are never shown. Defaults to true when absent. */
  published?: boolean;
  /** ISO date. Projects dated in the future are hidden until that date. */
  publishedAt?: string;
}
