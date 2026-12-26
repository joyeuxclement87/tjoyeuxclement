'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { TbArrowUp, TbArrowUpRight } from "react-icons/tb";
import { SITE, socialLinks } from "@/lib/site";
import { isSupabaseConfigured, storageUrl } from "@/lib/supabase";
import { createSupabaseBrowserClient } from "@/lib/supabase-browser";
import { Reveal } from "@/components/ui/Reveal";

export default function Footer() {
  const year = new Date().getFullYear();
  const [signaturePath, setSignaturePath] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;

    async function loadSignature() {
      try {
        const supabase = createSupabaseBrowserClient();
        const { data, error } = await supabase
          .from("site_settings")
          .select("signature_image_path")
          .eq("id", 1)
          .maybeSingle();
        if (error) throw error;
        if (active) {
          setSignaturePath(
            typeof data?.signature_image_path === "string"
              ? data.signature_image_path
              : null
          );
        }
      } catch (cause) {
        console.error("Failed to load the footer signature setting:", cause);
      }
    }

    void loadSignature();
    return () => {
      active = false;
    };
  }, []);

  const signatureUrl = storageUrl(signaturePath);

  return (
    <footer className="section-sheet overflow-hidden bg-[var(--background)] text-[var(--foreground)] transition-colors duration-300">
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14 xl:px-20">
        <section
          aria-labelledby="footer-cta-heading"
          className="grid gap-8 border-b border-[var(--border)] py-16 sm:py-20 lg:grid-cols-[1.3fr_0.7fr] lg:items-end lg:gap-12 lg:py-28"
        >
          <Reveal>
            <p className="mb-5 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">
              <span className="text-[var(--accent)]" aria-hidden="true">{"//"}</span>
              <span>Next project</span>
            </p>
            <h2
              id="footer-cta-heading"
              className="font-sans text-[clamp(3.25rem,9vw,7.5rem)] font-black uppercase leading-[0.82] tracking-[-0.075em]"
            >
              Let&apos;s build
              <span className="block text-[var(--accent)]">the thing.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="flex flex-col items-start gap-6 lg:items-end">
            <p className="max-w-md text-base leading-[1.65] text-[var(--muted)] lg:text-right">
              Have something in mind? Let&apos;s shape it together.
            </p>
            <Link
              href="/contact"
              className="group cta-interactive cta-primary inline-flex items-center gap-4 pl-6 pr-1.5 text-xs font-medium"
            >
              <span>Start a project</span>
              <span className="cta-primary-arrow inline-flex shrink-0 items-center justify-center">
                <TbArrowUpRight className="cta-arrow h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </span>
            </Link>
          </Reveal>
        </section>

        <Reveal className="grid grid-cols-2 gap-x-8 gap-y-12 border-b border-[var(--border)] py-12 sm:grid-cols-4 sm:gap-8 sm:py-16">
          <div className="col-span-2 max-w-sm sm:col-span-1">
            <Link href="/#home" aria-label={`${SITE.name}, home`} className="inline-flex min-h-10 items-center">
              {signatureUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={signatureUrl}
                  alt={`${SITE.name} signature`}
                  className="h-auto w-auto max-h-12 max-w-[180px] object-contain"
                  onError={() => setSignaturePath(null)}
                />
              ) : (
                <span className="font-editorial text-xl leading-none tracking-[-0.03em] sm:text-2xl">
                  {SITE.name}
                </span>
              )}
            </Link>
            <p className="mt-5 text-sm leading-[1.7] text-[var(--muted)]">
              Curiosity sparks ideas. Care brings them to life.
            </p>
          </div>

          <nav aria-label="Footer pages">
            <h3 className="mb-5 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
              Pages
            </h3>
            <ul className="space-y-3 text-sm">
              <li><Link className="editorial-link" href="/#home">Home</Link></li>
              <li><Link className="editorial-link" href="/#work">Work</Link></li>
              <li><Link className="editorial-link" href="/#about">About</Link></li>
              <li><Link className="editorial-link" href="/#services">Services</Link></li>
              <li><Link className="editorial-link" href="/#skills">Tools</Link></li>
              <li><Link className="editorial-link" href="/#contact">Contact</Link></li>
            </ul>
          </nav>

          <div>
            <h3 className="mb-5 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
              Elsewhere
            </h3>
            <ul className="space-y-3 text-sm">
              {socialLinks.map((social) => (
                <li key={social.name}>
                  <a
                    className="editorial-link"
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {social.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-2 sm:col-span-1">
            <h3 className="mb-5 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
              Say hello
            </h3>
            <a className="editorial-link break-all text-sm" href={`mailto:${SITE.email}`}>
              {SITE.email}
            </a>
            <p className="mt-5 flex items-center gap-2 font-mono text-[11px] tracking-[0.08em] text-[var(--muted)]">
              <span className="h-2 w-2 rounded-full bg-[var(--accent-dot)]" aria-hidden="true" />
              {SITE.location}
            </p>
          </div>
        </Reveal>

        <div className="flex flex-wrap items-center justify-between gap-4 py-5 text-xs text-[var(--muted)]">
          <p>© {year} {SITE.name}. All rights reserved.</p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="group inline-flex min-h-11 items-center gap-2 rounded-full"
          >
            <span className="editorial-link">Back to top</span>
            <TbArrowUp className="h-4 w-4 transition-transform duration-300 ease-editorial group-hover:-translate-y-0.5 group-focus-visible:-translate-y-0.5" aria-hidden="true" />
          </button>
        </div>

        <div aria-hidden="true" className="group overflow-hidden pt-5">
          <div className="animate-marquee-right flex w-max select-none whitespace-nowrap font-sans text-[clamp(5rem,22vw,20rem)] font-black uppercase leading-[0.72] tracking-[-0.09em] text-[var(--foreground)] group-hover:[animation-play-state:paused]">
            {[0, 1].map((copy) => (
              <span key={copy} className="shrink-0 pr-12">
                {SITE.name}<span className="text-[var(--accent)]">.</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
