'use client';

import { motion } from "motion/react";
import Link from "next/link";
import { TbArrowUpRight } from "react-icons/tb";
import { MOTION_EASE, MOTION_VIEWPORT, Reveal } from "@/components/ui/Reveal";

const services = [
  {
    index: "01",
    title: "Graphic design",
    description:
      "Brand identities, posters, campaign visuals and social graphics built for clarity and visual impact.",
    focus: "Branding · Print & Posters · Social Graphics",
  },
  {
    index: "02",
    title: "Video editing & motion graphics",
    description:
      "Promotional films, social edits and kinetic motion graphics paced to hold attention.",
    focus: "Commercial Edits · Motion Design · Short-Form Video",
  },
  {
    index: "03",
    title: "Web design & development",
    description:
      "Responsive portfolio, business and product websites designed and built with modern frontend craft.",
    focus: "UI Design · Landing Pages · Frontend Development",
  },
];

export default function Services() {
  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="section-sheet bg-[var(--surface)] py-20 text-[var(--foreground)] transition-colors duration-300 sm:py-24 lg:py-28"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-20">
        <Reveal className="mb-10 grid grid-cols-1 gap-5 sm:mb-14 sm:grid-cols-[minmax(180px,0.7fr)_2fr] sm:items-end sm:gap-8">
          <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">
            <span className="text-[var(--accent)]">03</span>
            <span aria-hidden="true">{"//"}</span>
            <span>What I do</span>
          </p>
          <h2 id="services-heading" className="font-editorial text-[clamp(2.5rem,5vw,4.25rem)] leading-[0.96] tracking-[-0.025em] font-normal">
            What I <em className="italic">create</em>
          </h2>
        </Reveal>

        <ul className="border-b border-[var(--border)]">
          {services.map((service, i) => (
            <motion.li
              key={service.index}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={MOTION_VIEWPORT}
              transition={{ duration: 0.6, delay: i * 0.06, ease: MOTION_EASE }}
              className="border-t border-[var(--border)] py-1.5"
            >
              <Link
                href="/contact"
                className="group flex items-center gap-4 rounded-card px-3 py-5 transition-[background-color,transform] duration-300 ease-editorial hover:bg-[var(--hover)] focus-visible:bg-[var(--hover)] active:scale-[0.995] sm:gap-8 sm:px-6 sm:py-7"
              >
                <span className="w-7 shrink-0 font-mono text-[11px] tracking-[0.14em] text-[var(--accent)] transition-transform duration-300 ease-editorial group-hover:translate-x-0.5 group-focus-visible:translate-x-0.5 sm:w-10">
                  {service.index}
                </span>
                <span className="min-w-0 flex-1">
                  <h3 className="font-editorial text-[1.5rem] leading-[1.08] tracking-[-0.02em] text-[var(--foreground)] transition-[color,transform] duration-300 ease-editorial group-hover:translate-x-0.5 group-hover:text-[var(--accent)] group-focus-visible:translate-x-0.5 group-focus-visible:text-[var(--accent)] sm:text-[2rem]">
                    {service.title}
                  </h3>
                  <p className="mt-2 text-[0.875rem] leading-[1.6] text-[var(--muted)] sm:text-[0.9375rem]">
                    {service.description}
                  </p>
                  <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--muted)] sm:text-[11px]">
                    {service.focus}
                  </p>
                </span>
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--border)] text-[var(--foreground)] transition-all duration-300 ease-editorial group-hover:scale-105 group-hover:border-[var(--button-bg)] group-hover:bg-[var(--button-bg)] group-hover:text-[var(--button-fg)] group-focus-visible:scale-105 group-focus-visible:border-[var(--button-bg)] group-focus-visible:bg-[var(--button-bg)] group-focus-visible:text-[var(--button-fg)] sm:h-12 sm:w-12">
                  <TbArrowUpRight className="h-4 w-4 transition-transform duration-300 ease-editorial group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-focus-visible:-translate-y-0.5 group-focus-visible:translate-x-0.5 sm:h-5 sm:w-5" strokeWidth={1.75} aria-hidden="true" />
                </span>
              </Link>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
