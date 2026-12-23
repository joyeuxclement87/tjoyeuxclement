'use client';

import { useState, type FormEvent } from "react";
import { motion } from "motion/react";
import { useForm } from "@formspree/react";
import { socialLinks } from "@/lib/site";

const EASE = [0.22, 1, 0.36, 1] as const;
const EMAIL = "joyeuxclement87@gmail.com";
const FORM_ID = "xpqkkaoa"; // existing Formspree integration (public form id)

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

const reveal = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
};

const label =
  "block text-[11px] font-mono uppercase tracking-[0.12em] text-[var(--muted)] mb-2";
const field =
  "w-full bg-transparent border-0 border-b border-[var(--border)] py-3 text-lg text-[var(--foreground)] placeholder:text-[var(--muted)]/50 outline-none transition-colors duration-300 hover:border-[var(--foreground)]/40 focus:border-[var(--accent)] focus-visible:shadow-[0_1px_0_0_var(--accent)] rounded-none";

export default function Contact() {
  const [state, submit] = useForm(FORM_ID);
  const [errors, setErrors] = useState<Errors>({});
  const [networkError, setNetworkError] = useState(false);
  const [sending, setSending] = useState(false);

  const busy = sending || state.submitting;

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return; // prevent duplicate submissions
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

      const [, tgRes] = await Promise.all([
        submit(e),
        fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }),
      ]);

      if (!tgRes.ok) {
        setNetworkError(true);
      }
    } catch {
      setNetworkError(true);
    } finally {
      setSending(false);
    }
  }

  const failed = !state.succeeded && !busy && (networkError || (state.errors != null && Object.keys(state.errors).length > 0 ));

  return (
    <section
      id="contact"
      className="bg-[var(--background)] text-[var(--foreground)] py-24 sm:py-28 lg:py-36 border-t border-[var(--border)] transition-colors duration-300"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-20">
        {/* Intro */}
        <motion.div {...reveal} transition={{ duration: 0.8, ease: EASE }} className="mb-16 lg:mb-24 max-w-5xl">
          <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-[var(--accent)] mb-6">
            04 — Contact
          </p>
          <h2 className="font-display font-semibold tracking-tighter leading-[0.95] text-5xl sm:text-7xl lg:text-[7.5rem]">
            Have a project <span className="font-editorial italic font-normal">in mind?</span>
          </h2>
          <p className="mt-8 max-w-xl text-lg sm:text-xl text-[var(--secondary)] leading-relaxed">
            Let&apos;s turn your next idea into something worth seeing. Tell me what you&apos;re working on.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-20 xl:gap-28">
          {/* Left: info */}
          <motion.div
            {...reveal}
            transition={{ duration: 0.8, ease: EASE }}
            className="lg:col-span-5 space-y-10"
          >
            <p className="text-[var(--secondary)] leading-relaxed max-w-md">
              Whether it&apos;s a brand, a film, or a website, I&apos;d love to hear about it. Write to me directly or use the form and I&apos;ll reply personally.
            </p>

            <div>
              <p className={label}>Email</p>
              <a
                href={`mailto:${EMAIL}`}
                className="inline-block py-1 text-xl sm:text-2xl md:text-3xl tracking-tight break-all border-b border-transparent hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors duration-300"
              >
                {EMAIL}
              </a>
            </div>

            <div>
              <p className={label}>Location</p>
              <p className="text-lg">Kigali, Rwanda</p>
            </div>

            <div>
              <p className={label}>Elsewhere</p>
              <ul className="flex flex-wrap gap-x-6 gap-y-1">
                {socialLinks.map((s) => (
                  <li key={s.name}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center min-h-11 text-base text-[var(--secondary)] hover:text-[var(--foreground)] hover:-translate-y-0.5 transition-all duration-300"
                    >
                      {s.name}&nbsp;<span aria-hidden>↗</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="inline-flex items-center gap-3 text-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--success)] opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--success)]" />
              </span>
              <span className="font-mono uppercase tracking-[0.12em] text-[11px] text-[var(--muted)]">
                Available for projects
              </span>
            </div>
          </motion.div>

          {/* Right: form */}
          <motion.div
            {...reveal}
            transition={{ duration: 0.8, delay: 0.1, ease: EASE }}
            className="lg:col-span-7"
          >
            {state.succeeded ? (
              <div role="status" className="py-8">
                <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-[var(--success)] mb-4">
                  Inquiry sent
                </p>
                <h3 className="font-display font-semibold tracking-tighter text-4xl sm:text-5xl leading-tight">
                  Thank you. I&apos;ll be in touch soon.
                </h3>
                <p className="mt-6 text-[var(--secondary)] max-w-md">
                  Your inquiry has been delivered. Expect a personal reply by email. You can also write to{" "}
                  <a className="underline underline-offset-4 hover:text-[var(--accent)]" href={`mailto:${EMAIL}`}>
                    {EMAIL}
                  </a>.
                </p>
              </div>
            ) : (
              <form onSubmit={onSubmit} noValidate className="space-y-9" aria-busy={busy}>
                {/* honeypot */}
                <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-9">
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-9">
                  <div>
                    <label htmlFor="projectType" className={label}>Project type</label>
                    <select id="projectType" name="projectType" defaultValue="" className={`${field} cursor-pointer`}>
                      <option value="" disabled>Select one</option>
                      {projectTypes.map((t) => <option key={t} value={t} className="text-black">{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="budget" className={label}>Budget range <span className="normal-case tracking-normal">(optional)</span></label>
                    <select id="budget" name="budget" defaultValue="" className={`${field} cursor-pointer`}>
                      <option value="">Prefer to discuss</option>
                      {budgets.map((b) => <option key={b} value={b} className="text-black">{b}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="message" className={label}>Project details *</label>
                  <textarea id="message" name="message" rows={5} required
                    placeholder="What are you making, who is it for, and when do you need it?"
                    aria-invalid={!!errors.message} aria-describedby={errors.message ? "message-err" : undefined}
                    className={`${field} resize-y min-h-32`} />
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
                  className="group w-full sm:w-auto inline-flex items-center justify-center gap-3 min-h-14 px-10 py-4 rounded-full bg-[var(--button-bg)] text-[var(--button-fg)] text-base font-medium shadow-sm hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)] transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                >
                  {busy ? "Sending…" : "Send project inquiry ↗"}
                </button>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
