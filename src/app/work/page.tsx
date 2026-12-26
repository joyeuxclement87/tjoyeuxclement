import type { Metadata } from "next";
import Navigation from "@/layout/Navigation";
import Footer from "@/layout/Footer";
import Contact from "@/components/common/Contact";
import WorkGrid from "@/components/common/WorkGrid";
import FloatingActions from "@/components/ui/FloatingActions";
import { getProjectsResult } from "@/lib/projects";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Work",
  description:
    "The complete portfolio of T. Joyeux Clement: branding, graphic design, social media, video, motion graphics and web design projects from Kigali, Rwanda.",
  alternates: { canonical: "/work" },
  openGraph: { url: "/work", title: "Work — T. Joyeux Clement" },
};

export default async function WorkPage() {
  const { projects, status } = await getProjectsResult();
  return (
    <div className="min-h-screen font-sans bg-[var(--background)] text-[var(--foreground)]">
      <Navigation />
      <main id="main" className="page-enter pt-[4.5rem]">
        <div className="pt-12 sm:pt-16">
          <WorkGrid projects={projects} status={status} />
        </div>
      </main>
      <Contact />
      <FloatingActions show={true} />
      <Footer />
    </div>
  );
}
