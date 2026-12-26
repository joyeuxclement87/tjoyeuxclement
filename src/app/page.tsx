import type { Metadata } from "next";
import HomePage from "@/components/common/HomePage";
import { SITE, SITE_URL, socialLinks } from "@/lib/site";
import { getProjectsResult } from "@/lib/projects";
import { getExperienceResult } from "@/lib/experience";
import { selectFeatured } from "@/lib/project-utils";

export const revalidate = 60;

export const metadata: Metadata = {
  title: { absolute: SITE.title },
  description: SITE.description,
  alternates: { canonical: "/" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: SITE.fullName,
      alternateName: SITE.name,
      url: SITE_URL,
      email: `mailto:${SITE.email}`,
      image: `${SITE_URL}/hero-image.png`,
      jobTitle: "Graphic Designer, Video Editor and Web Designer",
      address: { "@type": "PostalAddress", addressLocality: "Kigali", addressCountry: "RW" },
      knowsAbout: ["Graphic design", "Branding", "Video editing", "Motion graphics", "Web design"],
      sameAs: socialLinks.map((s) => s.url),
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE.name,
      description: SITE.description,
      inLanguage: "en",
      publisher: { "@id": `${SITE_URL}/#person` },
    },
  ],
};

export default async function Page() {
  const [projectsResult, experienceResult] = await Promise.all([
    getProjectsResult(),
    getExperienceResult(),
  ]);
  const { projects: allProjects, status } = projectsResult;
  const featured = selectFeatured(allProjects, 4);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <HomePage
        featured={featured}
        allProjects={allProjects}
        status={status}
        experienceEntries={experienceResult.entries}
        experienceStatus={experienceResult.status}
      />
    </>
  );
}
