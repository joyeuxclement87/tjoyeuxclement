import Link from "next/link";
import { socialLinks } from "@/lib/site";

const navLinks = [
  { name: "Work", href: "/work" },
  { name: "About", href: "/#about" },
  { name: "Skills", href: "/#skills" },
  { name: "Contact", href: "/contact" },
];

const linkCls =
  "inline-flex items-center min-h-10 text-sm text-[var(--secondary)] hover:text-[var(--foreground)] transition-colors duration-300";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[var(--surface)] text-[var(--foreground)] border-t border-[var(--border)] transition-colors duration-300">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-20 pt-16 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
          <div className="md:col-span-6">
            <p className="font-display font-semibold tracking-tight text-2xl">T. Joyeux Clement</p>
            <p className="mt-3 max-w-sm text-[var(--secondary)] leading-relaxed">
              Designer and creative developer in Kigali, shaping brands, motion and digital experiences with clarity.
            </p>
          </div>

          <nav aria-label="Footer" className="md:col-span-2">
            <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-[var(--muted)] mb-3">Navigate</p>
            <ul>
              {navLinks.map((l) => (
                <li key={l.name}><Link href={l.href} className={linkCls}>{l.name}</Link></li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-4">
            <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-[var(--muted)] mb-3">Social</p>
            <ul className="grid grid-cols-2">
              {socialLinks.map((s) => (
                <li key={s.name}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className={linkCls}>{s.name}</a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-6 border-t border-[var(--border)] flex flex-col sm:flex-row gap-2 justify-between text-[11px] font-mono uppercase tracking-[0.08em] text-[var(--muted)]">
          <span>© {year} T. Joyeux Clement</span>
          <span>Kigali, Rwanda</span>
        </div>
      </div>
    </footer>
  );
}
