'use client';

import { useState, useEffect } from 'react';
import Navigation from '@/layout/Navigation';
import Hero from '@/components/common/Hero';
import SelectedWork from '@/components/common/SelectedWork';
import type { Project } from '@/types';
import type { ProjectsStatus } from '@/lib/projects';
import About from '@/components/common/About';
import Skills from '@/components/common/Skills';
import Approach from '@/components/common/Approach';
import Services from '@/components/common/Projects';
import Contact from '@/components/common/Contact';
import Footer from '@/layout/Footer';
import FloatingActions from '@/components/ui/FloatingActions';

const SECTIONS = ['home', 'work', 'about', 'services', 'skills', 'approach', 'contact'];

export default function HomePage({
  featured,
  allProjects,
  status,
}: {
  featured: Project[];
  allProjects: Project[];
  status: ProjectsStatus;
}) {
  const [activeSection, setActiveSection] = useState('home');

  // Handle hash scrolling on mount
  useEffect(() => {
    const hash = window.location.hash;
    if (hash) {
      const t = setTimeout(() => {
        document.getElementById(hash.substring(1))?.scrollIntoView();
      }, 150);
      return () => clearTimeout(t);
    }
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const current = SECTIONS.find((section) => {
        const element = document.getElementById(section);
        if (!element) return false;
        const rect = element.getBoundingClientRect();
        return rect.top <= 120 && rect.bottom >= 120;
      });
      if (current) setActiveSection(current);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen relative font-sans bg-[var(--background)] text-[var(--foreground)]">
      <Navigation activeSection={activeSection} />

      <main id="main" className="relative">
        <section id="home">
          <Hero />
        </section>
        <SelectedWork projects={featured} status={status} />
        <About />
        <Services projects={allProjects} />
        <Skills />
        <Approach />
        <Contact />
      </main>

      <FloatingActions show={true} />
      <Footer />
    </div>
  );
}
