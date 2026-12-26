import type { Metadata } from "next";
import Navigation from "@/layout/Navigation";
import Contact from "@/components/common/Contact";
import Footer from "@/layout/Footer";
import FloatingActions from "@/components/ui/FloatingActions";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Have a project in mind? Send a project inquiry to T. Joyeux Clement in Kigali, Rwanda — branding, design, video and web.",
  alternates: { canonical: "/contact" },
  openGraph: { url: "/contact", title: "Contact — T. Joyeux Clement" },
};

export default function ContactPage() {
  return (
    <div className="min-h-screen font-sans bg-[var(--background)] text-[var(--foreground)]">
      <Navigation />
      <main id="main" className="page-enter pt-[4.5rem]">
        <Contact showFormByDefault={true} overlap={false} />
      </main>
      <FloatingActions show={true} />
      <Footer />
    </div>
  );
}
