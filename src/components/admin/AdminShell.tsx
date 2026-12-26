'use client';

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  TbMenu2,
  TbX,
  TbArrowUpRight,
  TbLogout,
  TbPlus,
  TbLayoutGrid,
  TbFolder,
  TbSettings,
} from "react-icons/tb";
import { createSupabaseBrowserClient } from "@/lib/supabase-browser";
import { MOTION_EASE } from "@/components/ui/Reveal";

const navItems = [
  { name: "Overview", href: "/admin", icon: TbLayoutGrid, exact: true },
  { name: "Projects", href: "/admin/projects", icon: TbFolder, exact: false },
  { name: "New project", href: "/admin/projects/new", icon: TbPlus, exact: true },
  { name: "Site settings", href: "/admin/settings", icon: TbSettings, exact: true },
];

export default function AdminShell({
  userEmail,
  children,
}: {
  userEmail: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
    } finally {
      router.replace("/admin/login");
      router.refresh();
    }
  }

  const isActive = (href: string, exact: boolean) => {
    if (exact) return pathname === href;
    if (href === "/admin/projects") {
      return pathname.startsWith("/admin/projects") && pathname !== "/admin/projects/new";
    }
    return pathname.startsWith(href);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full justify-between p-6">
      <div>
        <div className="flex items-center justify-between pb-6 border-b border-[var(--border)]">
          <Link
            href="/admin"
            onClick={() => setMobileOpen(false)}
            className="flex flex-col"
          >
            <span className="font-editorial text-2xl leading-none tracking-[-0.02em]">
              T. Joyeux Clement
            </span>
            <span className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--accent)]">
              Portfolio Admin
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
            className="icon-circle lg:hidden inline-flex items-center justify-center rounded-full border border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)]"
          >
            <TbX className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        <nav aria-label="Admin navigation" className="mt-6 space-y-1">
          {navItems.map((item) => {
            const active = isActive(item.href, item.exact);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-colors duration-200 border ${
                  active
                    ? "bg-[var(--button-bg)] text-[var(--button-fg)] border-[var(--button-bg)] font-medium"
                    : "border-transparent text-[var(--secondary)] hover:text-[var(--foreground)] hover:bg-[var(--hover)]"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="pt-6 border-t border-[var(--border)] space-y-4">
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-interactive btn-secondary flex items-center justify-between rounded-full px-3.5 py-2 text-xs font-mono uppercase tracking-[0.12em] text-[var(--muted)] border border-[var(--border)] transition-colors"
        >
          <span>View live site</span>
          <TbArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
        </Link>

        <div className="px-1">
          <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-[var(--muted)]">
            Signed in as
          </p>
          <p className="mt-1 text-xs text-[var(--foreground)] truncate" title={userEmail}>
            {userEmail}
          </p>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          className="btn-interactive btn-secondary w-full flex items-center justify-center gap-2 rounded-full px-3.5 py-2.5 text-xs font-mono uppercase tracking-[0.12em] border border-[var(--border)] text-[var(--secondary)] disabled:opacity-60"
        >
          <TbLogout className="w-4 h-4" strokeWidth={1.75} />
          <span>{signingOut ? "Signing out…" : "Sign out"}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] flex flex-col lg:flex-row">
      {/* Mobile top bar */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-5 h-16 bg-[var(--background)] border-b border-[var(--border)]">
        <Link href="/admin" className="font-editorial text-xl tracking-[-0.02em]">
          T. Joyeux Clement <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--accent)] ml-1">Admin</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation"
          className="icon-circle inline-flex items-center justify-center rounded-full border border-[var(--border)]"
        >
          <TbMenu2 className="w-5 h-5" strokeWidth={1.75} />
        </button>
      </header>

      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-[var(--border)] bg-[var(--surface)] sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: MOTION_EASE }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.28, ease: MOTION_EASE }}
              className="relative w-72 max-w-[85vw] bg-[var(--surface)] border-r border-[var(--border)] h-full z-10 rounded-r-[20px] overflow-hidden"
            >
              {sidebarContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main workspace */}
      <main id="main" className="flex-1 min-w-0 px-5 sm:px-8 lg:px-12 py-8 lg:py-10">
        <div className="max-w-5xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
