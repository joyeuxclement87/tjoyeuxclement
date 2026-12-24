'use client';

import { motion, AnimatePresence, useScroll, useMotionValueEvent } from "motion/react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { TbArrowUpRight, TbMoon, TbSun } from "react-icons/tb";
import { useTheme } from "@/components/ui/ThemeProvider";

const navItems = [
  { name: 'Work',     href: '/work',      id: 'work',     index: '01' },
  { name: 'About',    href: '/#about',    id: 'about',    index: '02' },
  { name: 'Services', href: '/#services', id: 'services', index: '03' },
  { name: 'Tools',    href: '/#skills',   id: 'skills',   index: '04' },
];

const mobileNavItems = [
  ...navItems,
  { name: 'Contact', href: '/contact', id: 'contact', index: '05' },
];

function MenuToggleIcon({ open }: { open: boolean }) {
  return (
    <div className="w-5 h-4 flex flex-col justify-center items-center relative">
      <motion.span
        animate={open ? { rotate: 45, y: 0 } : { rotate: 0, y: -3.5 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="absolute w-5 h-[1.25px] bg-[var(--foreground)] block"
      />
      <motion.span
        animate={open ? { rotate: -45, y: 0 } : { rotate: 0, y: 3.5 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="absolute w-5 h-[1.25px] bg-[var(--foreground)] block"
      />
    </div>
  );
}

function ThemeToggleButton() {
  const { theme, toggleTheme, mounted } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      title={isDark ? "Light mode" : "Dark mode"}
      className="icon-circle w-9 h-9 inline-flex items-center justify-center rounded-full border border-[var(--border)] text-[var(--foreground)]"
    >
      {mounted ? (
        isDark ? (
          <TbSun className="w-4 h-4" strokeWidth={1.75} />
        ) : (
          <TbMoon className="w-4 h-4" strokeWidth={1.75} />
        )
      ) : (
        <span className="w-3.5 h-3.5 rounded-full bg-[var(--muted)]/40" />
      )}
    </button>
  );
}

export default function Navigation({ activeSection }: { activeSection?: string }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => {
    setScrolled(y > 20);
  });

  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  const isItemActive = (item: typeof mobileNavItems[0]) =>
    (pathname.startsWith('/work') && item.id === 'work')    ||
    (pathname === '/contact' && item.id === 'contact') ||
    (pathname === '/'        && activeSection === item.id);

  return (
    <>
      {/* ── Minimal Personal Portfolio Navigation ── */}
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-colors duration-300 border-b ${
          scrolled || isMobileMenuOpen
            ? 'bg-[var(--nav-scrolled)] border-[var(--border)] backdrop-blur-sm'
            : 'bg-[var(--background)]/80 border-transparent'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-20 h-[4.5rem] flex items-center justify-between gap-6">
          {/* Personal Wordmark */}
          <Link
            href="/#home"
            onClick={() => setIsMobileMenuOpen(false)}
            className="inline-flex items-baseline gap-1 text-[var(--foreground)] hover:opacity-75 transition-opacity duration-300 shrink-0"
          >
            <span className="font-editorial text-[1.5rem] sm:text-[1.65rem] tracking-[-0.02em] leading-none">
              T. Joyeux Clement
            </span>
            <span
              aria-hidden="true"
              className="w-1.5 h-1.5 rounded-full bg-[var(--accent-dot)] translate-y-[-1px]"
            />
          </Link>

          {/* Desktop Navigation — clean rounded pill container */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-1 rounded-full bg-[var(--surface)]/75 border border-[var(--border)] px-1.5 py-1"
          >
            {navItems.map((item) => {
              const active = isItemActive(item);
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  data-active={active ? "true" : "false"}
                  className={`px-4 py-1.5 rounded-full text-[11px] font-medium uppercase tracking-[0.14em] transition-colors duration-250 ${
                    active
                      ? 'bg-[var(--background)] text-[var(--foreground)] shadow-sm'
                      : 'text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--background)]/50'
                  }`}
                >
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls: Theme + Always-Visible Contact CTA */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            <ThemeToggleButton />
            <Link
              href="/contact"
              className="group btn-interactive btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[var(--button-bg)] text-[var(--button-fg)] text-[11px] font-medium uppercase tracking-[0.14em]"
            >
              <span>Let&apos;s collaborate</span>
              <TbArrowUpRight className="btn-arrow w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={1.75} />
            </Link>
          </div>

          {/* Mobile Controls */}
          <div className="flex md:hidden items-center gap-3">
            <ThemeToggleButton />
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              className="icon-circle w-9 h-9 inline-flex items-center justify-center rounded-full border border-[var(--border)] text-[var(--foreground)]"
              aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMobileMenuOpen}
            >
              <MenuToggleIcon open={isMobileMenuOpen} />
            </button>
          </div>
        </div>
      </header>

      {/* ── Full-Screen Mobile Drawer ── */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            key="mobile-drawer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-40 bg-[var(--background)] pt-24 pb-10 px-6 sm:px-10 flex flex-col justify-between md:hidden"
          >
            <nav aria-label="Mobile" className="flex flex-col border-t border-[var(--border)]">
              {mobileNavItems.map((item, i) => {
                const active = isItemActive(item);
                return (
                  <motion.div
                    key={item.name}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{
                      delay: 0.05 + i * 0.05,
                      duration: 0.38,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="border-b border-[var(--border)]"
                  >
                    <Link
                      href={item.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="py-5 flex items-baseline justify-between group"
                    >
                      <span
                        className={`font-editorial text-[2.75rem] leading-none tracking-[-0.02em] transition-colors duration-300 ${
                          active
                            ? 'text-[var(--foreground)] italic'
                            : 'text-[var(--foreground)]/80 group-hover:text-[var(--foreground)]'
                        }`}
                      >
                        {item.name}
                      </span>
                      <span className="font-mono text-[11px] text-[var(--muted)] tracking-widest">
                        {item.index}
                      </span>
                    </Link>
                  </motion.div>
                );
              })}
            </nav>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.38 }}
              className="flex flex-col gap-5 pt-8"
            >
              <Link
                href="/contact"
                onClick={() => setIsMobileMenuOpen(false)}
                className="group btn-interactive btn-primary w-full inline-flex items-center justify-center gap-2 py-4 rounded-full bg-[var(--button-bg)] text-[var(--button-fg)] text-xs font-medium uppercase tracking-[0.16em]"
              >
                <span>Let&apos;s collaborate</span>
                <TbArrowUpRight className="w-4 h-4" strokeWidth={1.75} />
              </Link>

              <div className="flex items-center justify-between text-[11px] font-mono text-[var(--muted)] uppercase tracking-[0.08em]">
                <span>Kigali, Rwanda</span>
                <a
                  href="mailto:joyeuxclement87@gmail.com"
                  className="hover:text-[var(--foreground)] transition-colors"
                >
                  joyeuxclement87@gmail.com
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
