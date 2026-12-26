'use client';

import { motion } from "motion/react";
import Link from "next/link";
import { TbArrowUpRight, TbMovie, TbPalette, TbWorldCode } from "react-icons/tb";

const EASE = [0.22, 1, 0.36, 1] as const;

const services = [
  {
    index: "01",
    title: "Graphic design",
    icon: TbPalette,
    description:
      "Brand identities, posters, campaign visuals and social graphics built for clarity and visual impact.",
    focus: "Branding · Print & Posters · Social Graphics",
  },
  {
    index: "02",
    title: "Video editing & motion graphics",
    icon: TbMovie,
    description:
      "Promotional films, social edits and kinetic motion graphics paced to hold attention.",
    focus: "Commercial Edits · Motion Design · Short-Form Video",
  },
  {
    index: "03",
    title: "Web design & development",
    icon: TbWorldCode,
    description:
      "Responsive portfolio, business and product websites designed and built with modern frontend craft.",
    focus: "UI Design · Landing Pages · Frontend Development",
  },
];

export default function Services() {
  return (
    <section
      id="services"
      className="bg-[var(--surface)] text-[var(--foreground)] py-20 sm:py-24 lg:py-28 transition-colors duration-300"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-20">
        <div className="max-w-2xl mb-12 sm:mb-16">
          <h2 className="font-editorial text-[clamp(2.5rem,5vw,4.25rem)] leading-[0.96] tracking-[-0.025em] font-normal">
            What I <em className="italic">create</em>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-14">
          {services.map((service, i) => {
            const Icon = service.icon;
            return (
              <motion.article
                key={service.index}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.6, delay: i * 0.06, ease: EASE }}
                className="group flex flex-col justify-between gap-6"
              >
                <div>
                  <div className="flex items-center gap-3 mb-5">
                    <span className="inline-flex items-center justify-center w-10 h-10 rounded-[12px] bg-[var(--background)] text-[var(--foreground)]">
                      <Icon className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <span className="font-mono text-[11px] tracking-[0.14em] text-[var(--accent)]">
                      {service.index}
                    </span>
                  </div>

                  <h3 className="font-editorial text-[1.85rem] sm:text-[2rem] leading-[1.08] tracking-[-0.02em] text-[var(--foreground)]">
                    {service.title}
                  </h3>

                  <p className="mt-3 text-[0.9375rem] leading-[1.65] text-[var(--muted)]">
                    {service.description}
                  </p>
                </div>

                <div className="flex flex-col gap-3">
                  <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
                    {service.focus}
                  </p>
                  <Link
                    href="/contact"
                    className="group btn-interactive btn-secondary inline-flex self-start items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--foreground)]"
                  >
                    <span>Discuss a project</span>
                    <TbArrowUpRight className="btn-arrow w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={1.75} />
                  </Link>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
