import type { ComponentType } from "react";
import Link from "next/link";
import { FaLinkedinIn } from "react-icons/fa6";
import {
  SiBehance,
  SiFacebook,
  SiGithub,
  SiInstagram,
  SiTiktok,
  SiX,
} from "react-icons/si";
import { SITE, socialLinks } from "@/lib/site";

const SOCIAL_ICONS: Record<string, ComponentType<{ className?: string }>> = {
  Behance: SiBehance,
  Instagram: SiInstagram,
  LinkedIn: FaLinkedinIn,
  Twitter: SiX,
  TikTok: SiTiktok,
  Facebook: SiFacebook,
  GitHub: SiGithub,
};

const navLinks = [
  { name: "Work", href: "/work" },
  { name: "About", href: "/#about" },
  { name: "Services", href: "/#services" },
  { name: "Tools", href: "/#skills" },
  { name: "Contact", href: "/contact" },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[var(--background)] text-[var(--foreground)] border-t border-[var(--border)] transition-colors duration-300">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-20 pt-16 pb-10">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-10">
          <div className="max-w-sm">
            <p className="font-editorial text-2xl sm:text-[1.75rem] tracking-[-0.02em]">
              {SITE.name}
            </p>
            <p className="mt-3 text-sm text-[var(--muted)] leading-relaxed">
              Creative designer and digital builder in {SITE.location}, shaping visual identities, motion and web experiences.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-8 sm:gap-14 lg:items-start">
            <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
              {navLinks.map((l) => (
                <Link
                  key={l.name}
                  href={l.href}
                  className="editorial-link py-1 text-xs font-mono uppercase tracking-[0.12em] text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
                >
                  {l.name}
                </Link>
              ))}
            </nav>

            <ul className="flex flex-wrap gap-2">
              {socialLinks.map((s) => {
                const Icon = SOCIAL_ICONS[s.name];
                return (
                  <li key={s.name}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.name}
                      title={s.name}
                      className="icon-circle inline-flex items-center justify-center w-9 h-9 rounded-full border border-[var(--border)] text-[var(--muted)]"
                    >
                      {Icon ? <Icon className="w-4 h-4" aria-hidden="true" /> : <span className="text-xs font-mono">{s.name.slice(0, 2)}</span>}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-6 border-t border-[var(--border)] flex flex-col sm:flex-row gap-2 justify-between text-xs text-[var(--muted)]">
          <span>© {year} {SITE.name}. All rights reserved.</span>
          <span>Crafted with care in {SITE.location}.</span>
        </div>
      </div>
    </footer>
  );
}
