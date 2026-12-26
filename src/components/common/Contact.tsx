'use client';

import { useState, type FormEvent, type ComponentType } from "react";
import { motion, AnimatePresence } from "motion/react";
import { FaLinkedinIn } from "react-icons/fa6";
import {
  SiBehance,
  SiFacebook,
  SiGithub,
  SiInstagram,
  SiTiktok,
  SiX,
} from "react-icons/si";
import { TbArrowUpRight, TbCheck, TbChevronDown, TbCopy } from "react-icons/tb";
import { SITE, socialLinks } from "@/lib/site";
import { MOTION_EASE, MOTION_VIEWPORT } from "@/components/ui/Reveal";

const SOCIAL_ICONS: Record<string, ComponentType<{ className?: string }>> = {
  Behance: SiBehance,
  Instagram: SiInstagram,
  LinkedIn: FaLinkedinIn,
  Twitter: SiX,
  TikTok: SiTiktok,
  Facebook: SiFacebook,
  GitHub: SiGithub,
};

const EMAIL = SITE.email;

const projectTypes = [
  "Graphic design / branding",
  "Video & motion",
  "Website / digital experience",
  "Something else",
];

const budgets = [
  "Under $500",
  "$500 – $1,500",
  "$1,500 – $5,000",
  "$5,000+",
  "Not sure yet",
];

type Errors = Partial<Record<"name" | "email" | "message", string>>;

const label =
  "block text-[11px] font-mono uppercase tracking-[0.12em] text-[var(--muted)] mb-2";
const field =
  "input-field w-full rounded-field border border-[var(--border)] bg-[var(--background)] px-4 py-3.5 text-base text-[var(--foreground)] placeholder:text-[var(--muted)]/60 hover:border-[var(--foreground)]/35";

export default function Contact({
  showFormByDefault = false,
  overlap = true,
}: {
  showFormByDefault?: boolean;
  overlap?: boolean;
}) {
  const [formOpen, setFormOpen] = useState(showFormByDefault);
  const [copied, setCopied] = useState(false);
  const [succeeded, setSucceeded] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [networkError, setNetworkError] = useState(false);
  const [sending, setSending] = useState(false);

  const busy = sending;

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget;
    const data = new FormData(form);
    const next: Errors = {};
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const message = String(data.get("message") || "").trim();
    if (!name) next.name = "Please tell me your name.";
    if (!email) next.email = "Please enter your email.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))
      next.email = "That email doesn't look right.";
    if (!message) next.message = "Please share a few details about the project.";
    else if (message.length < 10) next.message = "A little more detail, please (10+ characters).";
    setErrors(next);
    setNetworkError(false);
    if (Object.keys(next).length) {
      form.querySelector<HTMLElement>(`[name="${Object.keys(next)[0]}"]`)?.focus();
      return;
    }
    setSending(true);
    try {
      const payload = {
        name,
        email,
        projectType: String(data.get("projectType") || "").trim(),
        budget: String(data.get("budget") || "").trim(),
        message,
        _gotcha: String(data.get("_gotcha") || ""),
      };

      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        setNetworkError(true);
        return;
      }

      const result = await res.json();
      if (result?.ok) {
        setSucceeded(true);
      } else {
        setNetworkError(true);
      }
    } catch {
      setNetworkError(true);
    } finally {
      setSending(false);
    }
  }

  const failed = !succeeded && !busy && networkError;

  return (
    <section
      id="contact"
      className={`section-sheet ${overlap ? "" : "mt-0"} rounded-t-panel bg-[var(--surface-soft)] py-24 text-[var(--foreground)] transition-colors duration-300 sm:py-28 lg:py-36`}
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-20">
        {/* Closing Statement */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={MOTION_VIEWPORT}
          transition={{ duration: 0.7, ease: MOTION_EASE }}
          className="mx-auto max-w-3xl text-center"
        >
          <h2 className="font-editorial font-normal tracking-[-0.03em] leading-[0.96] text-[clamp(2.75rem,6vw,5.25rem)]">
            Good ideas. Bad ideas.{" "}
            <em className="italic block sm:inline">All welcome.</em>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-[1.0625rem] sm:text-[1.1875rem] text-[var(--muted)] leading-[1.6]">
            Have something in mind? Let&apos;s shape it together.
          </p>

          {/* Primary Actions: Let's connect + Copy email */}
          <div className="mt-9 flex flex-col items-center gap-3.5 sm:flex-row sm:justify-center sm:gap-4">
            <button
              type="button"
              onClick={() => {
                setFormOpen((v) => !v);
              }}
              aria-expanded={formOpen}
              className="group cta-interactive cta-primary inline-flex w-full items-center justify-center gap-4 pl-6 pr-1.5 text-xs font-medium sm:w-auto"
            >
              <span>Let&apos;s connect</span>
              <span className="cta-primary-arrow inline-flex shrink-0 items-center justify-center">
                <TbArrowUpRight className="cta-arrow w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              </span>
            </button>

            <button
              type="button"
              onClick={copyEmail}
              className="group cta-interactive cta-secondary inline-flex w-full items-center justify-center gap-3 px-6 text-xs font-medium sm:w-auto"
            >
              <AnimatePresence mode="wait" initial={false}>
                {copied ? (
                  <motion.span
                    key="copied"
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.92 }}
                    transition={{ duration: 0.16, ease: MOTION_EASE }}
                    className="inline-flex items-center gap-2.5"
                  >
                    <TbCheck className="w-4 h-4 text-[var(--success)]" strokeWidth={1.75} aria-hidden="true" />
                    <span>Email copied</span>
                  </motion.span>
                ) : (
                  <motion.span
                    key="copy"
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.92 }}
                    transition={{ duration: 0.16, ease: MOTION_EASE }}
                    className="inline-flex items-center gap-2.5"
                  >
                    <TbCopy className="w-4 h-4 text-[var(--muted)]" strokeWidth={1.75} aria-hidden="true" />
                    <span>Copy email</span>
                  </motion.span>
                )}
              </AnimatePresence>
              <TbArrowUpRight className="cta-arrow w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>

          {/* Direct info & Monochrome Social Icons */}
          <div className="mt-8 flex flex-col items-center gap-5">
            <a
              href={`mailto:${EMAIL}`}
              className="editorial-link text-sm text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
            >
              {EMAIL}
            </a>

            <ul className="flex flex-wrap items-center justify-center gap-2" aria-label="Social links">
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
                      className="icon-circle inline-flex items-center justify-center w-11 h-11 rounded-full border border-[var(--border)] bg-[var(--background)] text-[var(--muted)]"
                    >
                      {Icon ? <Icon className="w-4 h-4" aria-hidden="true" /> : <span className="text-xs font-mono">{s.name.slice(0, 2)}</span>}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </motion.div>

        {/* Expandable / Contact-page Telegram Inquiry Form */}
        <AnimatePresence initial={false}>
          {formOpen && (
            <motion.div
              key="contact-form-panel"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.35, ease: MOTION_EASE }}
              className="mx-auto mt-12 max-w-3xl rounded-frame border border-[var(--border)] bg-[var(--background)] p-6 sm:mt-14 sm:p-10"
            >
              {succeeded ? (
                <motion.div
                  role="status"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease: MOTION_EASE }}
                  className="py-4"
                >
                  <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-[var(--success)] mb-3">
                    Inquiry sent
                  </p>
                  <h3 className="font-editorial text-3xl sm:text-4xl leading-tight">
                    Thank you. I&apos;ll be in touch soon.
                  </h3>
                  <p className="mt-4 text-[var(--muted)] max-w-md">
                    Your inquiry has been delivered directly to my Telegram. You can also write to{" "}
                    <a className="underline underline-offset-4 hover:text-[var(--accent)]" href={`mailto:${EMAIL}`}>
                      {EMAIL}
                    </a>.
                  </p>
                </motion.div>
              ) : (
                <form onSubmit={onSubmit} noValidate className="space-y-7" aria-busy={busy}>
                  <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="name" className={label}>Name *</label>
                      <input id="name" name="name" type="text" autoComplete="name" required placeholder="Your name"
                        aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-err" : undefined}
                        className={field} />
                      {errors.name && <p id="name-err" className="mt-2 text-sm text-red-600 dark:text-red-400">{errors.name}</p>}
                    </div>
                    <div>
                      <label htmlFor="email" className={label}>Email *</label>
                      <input id="email" name="email" type="email" autoComplete="email" inputMode="email" required placeholder="you@company.com"
                        aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-err" : undefined}
                        className={field} />
                      {errors.email && <p id="email-err" className="mt-2 text-sm text-red-600 dark:text-red-400">{errors.email}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div>
                      <label htmlFor="projectType" className={label}>Project type</label>
                      <div className="relative">
                        <select id="projectType" name="projectType" defaultValue="" className={`${field} cursor-pointer appearance-none pr-10`}>
                          <option value="" disabled>Select one</option>
                          {projectTypes.map((t) => <option key={t} value={t} className="text-black">{t}</option>)}
                        </select>
                        <TbChevronDown
                          aria-hidden="true"
                          className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]"
                          strokeWidth={1.75}
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="budget" className={label}>Budget range <span className="normal-case tracking-normal">(optional)</span></label>
                      <div className="relative">
                        <select id="budget" name="budget" defaultValue="" className={`${field} cursor-pointer appearance-none pr-10`}>
                          <option value="">Prefer to discuss</option>
                          {budgets.map((b) => <option key={b} value={b} className="text-black">{b}</option>)}
                        </select>
                        <TbChevronDown
                          aria-hidden="true"
                          className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]"
                          strokeWidth={1.75}
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="message" className={label}>Project details *</label>
                    <textarea id="message" name="message" rows={4} required
                      placeholder="What are you making, who is it for, and when do you need it?"
                      aria-invalid={!!errors.message} aria-describedby={errors.message ? "message-err" : undefined}
                      className={`${field} resize-y min-h-28`} />
                    {errors.message && <p id="message-err" className="mt-2 text-sm text-red-600 dark:text-red-400">{errors.message}</p>}
                  </div>

                  {failed && (
                    <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                      Your inquiry wasn&apos;t sent. Please try again, or email me directly at{" "}
                      <a href={`mailto:${EMAIL}`} className="underline underline-offset-4">{EMAIL}</a>.
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={busy}
                    className="group cta-interactive cta-primary w-full sm:w-auto inline-flex items-center justify-center gap-4 pl-6 pr-1.5 text-xs font-medium disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    <span>{busy ? "Sending…" : "Send project inquiry"}</span>
                    <span className="cta-primary-arrow inline-flex shrink-0 items-center justify-center">
                      <TbArrowUpRight className="cta-arrow w-4 h-4" strokeWidth={1.75} />
                    </span>
                  </button>
                </form>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
