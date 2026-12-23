'use client';

import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRightIcon } from "@heroicons/react/24/outline";
import { Project } from "@/types";

const EASE = [0.22, 1, 0.36, 1] as const;

const services = [
  {
    index: "01",
    title: "Graphic design",
    match: ["brand", "logo", "poster", "graphic", "social", "print", "pdf"],
    items: [
      "Brand identity and visual communication",
      "Social media graphics",
      "Advertising and promotional designs",
      "Posters and marketing materials",
      "Creative campaign design",
    ],
  },
  {
    index: "02",
    title: "Video editing & motion graphics",
    match: ["video", "motion"],
    items: [
      "Promotional and commercial videos",
      "Social media video editing",
      "Motion graphics and animation",
      "Product videos",
      "Creative video storytelling",
    ],
  },
  {
    index: "03",
    title: "Web design & development",
    match: ["web", "ui", "digital"],
    items: [
      "Personal and business websites",
      "Portfolio websites",
      "Landing pages",
      "Responsive frontend development",
      "Website interface design",
    ],
  },
];

function findThumbnail(projects: Project[], match: string[]): Project | undefined {
  return projects.find((p) => {
    if (!p.image || typeof p.image !== "string" || p.image.trim() === "") return false;
    const raw = `${p.category || ""} ${p.displayCategory || ""}`.toLowerCase();
    return match.some((m) => raw.includes(m));
  });
}

// Thumbnails come from the shared published-project list (nothing is invented).
export default function Services({ projects }: { projects: Project[] }) {
  return (
    <section
      id="services"
      className="bg-[var(--background)] text-[var(--foreground)] py-20 sm:py-24 lg:py-28 border-b border-[var(--border)] transition-colors duration-300"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-20">
        {/* ── Introduction ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 pb-10 sm:pb-12 border-b border-[var(--border)]">
          <div className="lg:col-span-8">
            <h2 className="font-editorial text-[clamp(2.75rem,5.4vw,4.75rem)] leading-[0.95] tracking-[-0.025em] font-normal">
              <span className="block overflow-hidden pb-1">
                <motion.span
                  initial={{ y: "105%" }}
                  whileInView={{ y: "0%" }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.85, ease: EASE }}
                  className="block"
                >
                  What I can help
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-2">
                <motion.span
                  initial={{ y: "105%" }}
                  whileInView={{ y: "0%" }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.85, delay: 0.1, ease: EASE }}
                  className="block"
                >
                  you <em className="italic">create.</em>
                </motion.span>
              </span>
            </h2>
          </div>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.15, ease: EASE }}
            className="lg:col-span-4 lg:self-end text-[1rem] sm:text-[1.0625rem] leading-[1.6] text-[var(--muted)] max-w-md"
          >
            From visual identities to engaging content and digital experiences, I
            help bring creative ideas to life.
          </motion.p>
        </div>

        {/* ── Disciplines ── */}
        <div>
          {services.map((service, i) => {
            const thumb = findThumbnail(projects, service.match);
            return (
              <motion.article
                key={service.index}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.7, delay: i * 0.05, ease: EASE }}
                className="group grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-6 py-12 sm:py-14 border-b border-[var(--border)]"
              >
                {/* Number + title */}
                <div className="lg:col-span-6 flex gap-5 sm:gap-8">
                  <span className="font-editorial text-[clamp(2.5rem,5vw,4.5rem)] leading-[0.9] text-[var(--muted)] group-hover:text-[var(--accent)] transition-colors duration-500">
                    {service.index}
                  </span>
                  <h3 className="font-editorial text-[clamp(2rem,3.6vw,3.25rem)] leading-[1.02] tracking-[-0.02em] text-[var(--foreground)] max-w-md transition-all duration-300 group-hover:italic">
                    {service.title}
                  </h3>
                </div>

                {/* What's included + CTA */}
                <div className="lg:col-span-4 flex flex-col justify-between gap-8">
                  <ul className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
                    {service.items.map((item) => (
                      <li
                        key={item}
                        className="py-2.5 text-[0.9375rem] leading-[1.5] text-[var(--muted)] group-hover:text-[var(--foreground)] transition-colors duration-300"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href="/contact"
                    className="editorial-link self-start gap-2 pb-1 text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--foreground)]"
                  >
                    <span>Discuss a project</span>
                    <ArrowUpRightIcon className="w-3.5 h-3.5 stroke-[1.75]" />
                  </Link>
                </div>

                {/* Optional thumbnail from existing work */}
                <div className="lg:col-span-2 hidden lg:block">
                  {thumb && (
                    <div className="relative aspect-[4/5] w-full overflow-hidden bg-[var(--surface)] border border-[var(--border)]">
                      <Image
                        src={thumb.image}
                        alt={thumb.title}
                        fill
                        sizes="180px"
                        className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                    </div>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
