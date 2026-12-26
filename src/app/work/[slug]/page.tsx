import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TbArrowUpRight, TbBrandInstagram, TbExternalLink } from "react-icons/tb";
import Navigation from "@/layout/Navigation";
import Footer from "@/layout/Footer";
import { getAdjacentProjects, getProjectBySlug, getProjectsResult, getPublishedProjects } from "@/lib/projects";
import ProjectsNotice from "@/components/common/ProjectsNotice";
import { getProjectLayout, normalizeCategory } from "@/lib/project-utils";
import ToolBadge from "@/components/ui/ToolBadge";
import FloatingActions from "@/components/ui/FloatingActions";
import ProjectCard from "@/components/common/ProjectCard";
import ProjectGallery from "@/components/project/ProjectGallery";
import VideoPlayer from "@/components/project/VideoPlayer";
import type { Project, ProjectImage } from "@/types";
import { SITE, SITE_URL } from "@/lib/site";
import {
  ProjectImageLightboxProvider,
  ProjectImageTrigger,
} from "@/components/project/ProjectImageLightbox";

export const revalidate = 60;

type Params = { slug: string };

export async function generateStaticParams() {
  return (await getPublishedProjects()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "Project not found", robots: { index: false } };
  const description = project.line || project.description || `${project.title}, a project by ${SITE.name}.`;
  return {
    title: project.title,
    description,
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: {
      type: "article",
      url: `/work/${project.slug}`,
      title: `${project.title} — ${SITE.name}`,
      description,
      ...(project.image ? { images: [{ url: project.image, alt: project.imageAlt || project.title }] } : {}),
    },
  };
}

const label = "font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]";

function Paragraphs({ text }: { text: string }) {
  return (
    <div className="space-y-4 text-[1rem] sm:text-[1.0625rem] leading-[1.7] text-[var(--muted)] max-w-2xl">
      {text.split(/\n{2,}/).map((para, i) => (
        <p key={i}>{para}</p>
      ))}
    </div>
  );
}

function InfoRow({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-10 py-8 border-t border-[var(--border)]">
      <h2 className={`md:col-span-3 ${label}`}>{title}</h2>
      <div className="md:col-span-9">{children}</div>
    </section>
  );
}

function Cover({ project, category }: { project: Project; category: string }) {
  const known = !!(
    project.imageWidth && project.imageWidth > 0 &&
    project.imageHeight && project.imageHeight > 0
  );
  const portrait = known && project.imageHeight! > project.imageWidth! * 1.1;
  const canonical = normalizeCategory(project);
  const isWeb = canonical === "Web design";
  const imageWidth = known ? project.imageWidth! : 1200;
  const imageHeight = known ? project.imageHeight! : 900;

  return (
    <div
      className={`overflow-hidden rounded-card border border-[var(--border)] bg-[var(--surface)] sm:rounded-frame ${
        portrait ? "mx-auto max-w-[min(100%,760px)]" : ""
      }`}
    >
      {isWeb && (
        <div
          aria-hidden="true"
          className="flex items-center gap-1.5 px-4 py-2.5 border-b border-[var(--border)] bg-[var(--background)]"
        >
          <span className="w-2.5 h-2.5 rounded-full bg-[var(--border)]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[var(--border)]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[var(--border)]" />
        </div>
      )}
      <Image
        src={project.image}
        alt={project.imageAlt || `${project.title} — ${category}`}
        width={imageWidth}
        height={imageHeight}
        priority
        quality={92}
        sizes="(max-width: 1440px) 100vw, 1440px"
        style={{ width: "100%", height: "auto" }}
        className="block h-auto w-full object-contain"
      />
    </div>
  );
}

export default async function ProjectPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) {
    // A database outage must not look like a missing project.
    if ((await getProjectsResult()).status === "error") {
      return (
        <div className="min-h-screen font-sans bg-[var(--background)] text-[var(--foreground)]">
          <Navigation />
          <main id="main" className="pt-[4.5rem] max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-20 py-24">
            <Link href="/work" className="editorial-link py-2 text-[11px] font-medium uppercase tracking-[0.16em]">← All work</Link>
            <ProjectsNotice status="error" />
          </main>
          <Footer />
        </div>
      );
    }
    notFound();
  }
  const { prev, next } = await getAdjacentProjects(slug);
  const allPublished = await getPublishedProjects();
  const category = project.displayCategory || normalizeCategory(project);
  const related = allPublished
    .filter((p) => p.slug !== project.slug)
    .sort((a, b) => (normalizeCategory(a) === category ? -1 : 1) - (normalizeCategory(b) === category ? -1 : 1))
    .slice(0, 2);
  const layout = getProjectLayout(project);
  const intro = project.line || project.description;
  // Longer description is only shown as an overview when a short intro also exists.
  const overview = project.line && project.description ? project.description : undefined;
  const coverVideo = project.videos?.find(
    (video) => video.thumbnail && video.thumbnail === project.image
  );
  const heroVideo =
    coverVideo ??
    (layout === "video" && project.videoUrl
      ? {
          url: project.videoUrl,
          title: `${project.title} — video`,
          thumbnail: project.image || undefined,
          width: project.imageWidth,
          height: project.imageHeight,
        }
      : undefined);
  // For other layouts a single videoUrl is shown within the gallery.
  const galleryVideos = [
    ...(!heroVideo && project.videoUrl ? [{
      url: project.videoUrl,
      title: `${project.title} — video`,
      thumbnail: project.image || undefined,
      width: project.imageWidth,
      height: project.imageHeight,
    }] : []),
    ...(project.videos ?? []).filter((video) => video.url !== heroVideo?.url),
  ];
  const lightboxImages: ProjectImage[] = [
    ...(project.image && !heroVideo
      ? [{
          url: project.image,
          alt: project.imageAlt,
          width: project.imageWidth,
          height: project.imageHeight,
        }]
      : []),
    ...[...(project.images ?? [])]
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
      .filter(
        (image, index, list) =>
          (!!heroVideo || image.url !== project.image) &&
          list.findIndex((candidate) => candidate.url === image.url) === index
      ),
  ];
  const hasLinks = !!(project.liveUrl || (project.caseStudyUrl && project.caseStudyUrl !== "#") || (project.type === "pdf" && project.pdfUrl));
  const hasGallery = (project.images?.length ?? 0) + galleryVideos.length > 0;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: intro,
    url: `${SITE_URL}/work/${project.slug}`,
    genre: normalizeCategory(project),
    ...(project.image ? { image: project.image } : {}),
    ...(project.publishedAt ? { datePublished: project.publishedAt } : {}),
    ...(project.client ? { sponsor: { "@type": "Organization", name: project.client } } : {}),
    creator: { "@type": "Person", name: SITE.fullName, url: SITE_URL },
  };

  const meta = [project.year, project.client].filter(Boolean);

  return (
    <div className="min-h-screen font-sans bg-[var(--background)] text-[var(--foreground)]">
      <Navigation />
      <main id="main" className="pt-[4.5rem]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
        <ProjectImageLightboxProvider images={lightboxImages} title={project.title}>
        <article className="page-enter max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-20 py-12 sm:py-16 lg:py-20">
          <Link href="/work" className="editorial-link py-2 text-[11px] font-medium uppercase tracking-[0.16em]">
            ← All work
          </Link>

          {/* 1 · Introduction */}
          <header className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            <div className="lg:col-span-8">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)]">
                {category}
                {meta.length > 0 && <span className="text-[var(--muted)]"> · {meta.join(" · ")}</span>}
              </p>
              <h1 className="mt-4 font-editorial text-[clamp(2.75rem,6vw,5.5rem)] leading-[0.95] tracking-[-0.025em] font-normal">
                {project.title}
              </h1>
            </div>
            {intro && (
              <p className="lg:col-span-4 lg:self-end text-[1rem] sm:text-[1.0625rem] leading-[1.65] text-[var(--muted)]">
                {intro}
              </p>
            )}
          </header>

          {/* 2 · Concise metadata strip (only populated fields) */}
          {(project.client || project.year || project.role || (project.tools?.length ?? 0) > 0) && (
            <dl className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-6 py-6 border-y border-[var(--border)]">
              {project.client && (
                <div>
                  <dt className={label}>Client</dt>
                  <dd className="mt-1.5 text-[0.9375rem] text-[var(--foreground)]">{project.client}</dd>
                </div>
              )}
              {project.year && (
                <div>
                  <dt className={label}>Year</dt>
                  <dd className="mt-1.5 text-[0.9375rem] text-[var(--foreground)]">{project.year}</dd>
                </div>
              )}
              {project.role && (
                <div>
                  <dt className={label}>Role</dt>
                  <dd className="mt-1.5 text-[0.9375rem] text-[var(--foreground)]">{project.role}</dd>
                </div>
              )}
              {project.tools && project.tools.length > 0 && (
                <div className="col-span-2 sm:col-span-1">
                  <dt className={label}>Tools</dt>
                  <dd className="mt-2 flex flex-wrap gap-1.5">
                    {project.tools.map((t) => (
                      <ToolBadge key={t} name={t} />
                    ))}
                  </dd>
                </div>
              )}
            </dl>
          )}

          {/* 3 · Main presentation (adapts to project type) */}
          <div className="mt-10 sm:mt-12">
            {heroVideo ? (
              <VideoPlayer
                url={heroVideo.url}
                title={heroVideo.title || `${project.title} — video`}
                poster={heroVideo.thumbnail || project.image}
                width={heroVideo.width || project.imageWidth}
                height={heroVideo.height || project.imageHeight}
                priority
              />
            ) : project.image ? (
              <ProjectImageTrigger
                src={project.image}
                label={`View image full size: ${project.imageAlt || project.title}`}
              >
                <Cover project={project} category={category} />
              </ProjectImageTrigger>
            ) : null}
          </div>

          {hasLinks && (
            <div className="mt-6 flex flex-wrap gap-3.5">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group cta-interactive cta-primary inline-flex items-center gap-4 pl-6 pr-1.5 text-xs font-medium"
                >
                  <span>Visit live site</span>
                  <span className="cta-primary-arrow inline-flex shrink-0 items-center justify-center">
                    <TbArrowUpRight className="cta-arrow w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                </a>
              )}
              {project.caseStudyUrl && project.caseStudyUrl !== "#" && (
                <a
                  href={project.caseStudyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group cta-interactive cta-secondary inline-flex items-center gap-3 px-6 text-xs font-medium"
                >
                  <span>Case study</span>
                  <TbArrowUpRight className="cta-arrow w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                </a>
              )}
              {project.type === "pdf" && project.pdfUrl && (
                <a
                  href={project.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group cta-interactive cta-primary inline-flex items-center gap-4 pl-6 pr-1.5 text-xs font-medium"
                >
                  <span>Open PDF</span>
                  <span className="cta-primary-arrow inline-flex shrink-0 items-center justify-center">
                    <TbArrowUpRight className="cta-arrow w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                </a>
              )}
            </div>
          )}

          {project.externalUrl && (
            <div className="mt-5">
              <a
                href={project.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.12em] text-[var(--muted)] hover:text-[var(--foreground)] transition-colors duration-200"
              >
                {(project.externalPlatform || "Instagram").toLowerCase() === "instagram" ? (
                  <TbBrandInstagram className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                ) : (
                  <TbExternalLink className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                )}
                <span className="border-b border-transparent group-hover:border-[var(--foreground)] transition-colors">
                  {project.externalLabel || "View original post"}
                </span>
                <TbArrowUpRight
                  className="h-3.5 w-3.5 transition-transform duration-300 ease-editorial group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </a>
            </div>
          )}

          {/* 3 · Gallery */}
          {hasGallery && (
            <div className="mt-10 sm:mt-14">
              <ProjectGallery title={project.title} layout={layout} images={project.images} videos={galleryVideos} />
            </div>
          )}

          {/* 5 · Optional information — only sections with real content */}
          {(overview || project.brief || project.process || (project.deliverables?.length ?? 0) > 0) && (
            <div className="mt-16 sm:mt-24 border-b border-[var(--border)]">
              {overview && <InfoRow title="Overview"><Paragraphs text={overview} /></InfoRow>}
              {project.brief && <InfoRow title="Creative brief"><Paragraphs text={project.brief} /></InfoRow>}
              {project.process && <InfoRow title="Creative process"><Paragraphs text={project.process} /></InfoRow>}
              {project.deliverables && project.deliverables.length > 0 && (
                <InfoRow title="Final deliverables">
                  <ul className="divide-y divide-[var(--border)] border-y border-[var(--border)] max-w-2xl">
                    {project.deliverables.map((d) => (
                      <li key={d} className="py-2.5 text-[0.9375rem] text-[var(--muted)]">{d}</li>
                    ))}
                  </ul>
                </InfoRow>
              )}
            </div>
          )}

          {/* 6 · Related projects */}
          {related.length > 0 && (
            <section aria-labelledby="related-heading" className="mt-16 sm:mt-24 pt-12 border-t border-[var(--border)]">
              <div className="flex items-baseline justify-between gap-4 mb-8">
                <h2 id="related-heading" className="font-editorial text-[clamp(1.75rem,3vw,2.5rem)] leading-tight tracking-[-0.02em]">
                  More <em className="italic">work.</em>
                </h2>
                <Link href="/work" className="editorial-link text-[11px] font-mono uppercase tracking-[0.14em]">
                  All work ↗
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
                {related.map((item) => (
                  <ProjectCard
                    key={item.slug}
                    project={item}
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                ))}
              </div>
            </section>
          )}

          {/* 5 · Navigation */}
          <nav aria-label="More projects" className="mt-16 sm:mt-24 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 pt-6 border-t border-[var(--border)]">
            {prev ? (
              <Link href={`/work/${prev.slug}`} className="group rounded-card px-4 py-7 transition-colors duration-300 ease-editorial hover:bg-[var(--hover)] sm:px-6">
                <span className={`${label} inline-flex items-center gap-1.5 transition-transform duration-300 ease-editorial group-hover:-translate-x-0.5`}>← Previous project</span>
                <span className="mt-2 block font-editorial text-[2rem] leading-tight group-hover:italic">{prev.title}</span>
              </Link>
            ) : <span className="hidden sm:block" />}
            {next ? (
              <Link href={`/work/${next.slug}`} className="group rounded-card px-4 py-7 transition-colors duration-300 ease-editorial hover:bg-[var(--hover)] sm:px-6 sm:text-right">
                <span className={`${label} inline-flex items-center gap-1.5 transition-transform duration-300 ease-editorial group-hover:translate-x-0.5`}>Next project →</span>
                <span className="mt-2 block font-editorial text-[2rem] leading-tight group-hover:italic">{next.title}</span>
              </Link>
            ) : <span />}
          </nav>

          <div className="mt-6 flex flex-col sm:flex-row sm:items-end justify-between gap-8 pt-12 pb-4 border-t border-[var(--border)]">
            <div>
              <p className="font-editorial text-[clamp(2rem,4vw,3.25rem)] leading-[1.02] tracking-[-0.02em]">
                Have a project <em className="italic">in mind?</em>
              </p>
              <Link href="/work" className="editorial-link mt-5 py-2 text-[11px] font-medium uppercase tracking-[0.16em]">
                ← Back to all work
              </Link>
            </div>
            <Link
              href="/contact"
              className="group cta-interactive cta-primary self-start sm:self-auto inline-flex items-center gap-4 pl-6 pr-1.5 text-xs font-medium"
            >
              <span>Start a project</span>
              <span className="cta-primary-arrow inline-flex shrink-0 items-center justify-center">
                <TbArrowUpRight className="cta-arrow w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              </span>
            </Link>
          </div>
        </article>
        </ProjectImageLightboxProvider>
      </main>
      <FloatingActions show={true} />
      <Footer />
    </div>
  );
}
