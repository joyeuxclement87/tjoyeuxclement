import type { ComponentType } from "react";
import { TbTool } from "react-icons/tb";
import {
  SiBlender,
  SiCss,
  SiDavinciresolve,
  SiFigma,
  SiFramer,
  SiGit,
  SiHtml5,
  SiJavascript,
  SiNextdotjs,
  SiNodedotjs,
  SiReact,
  SiSupabase,
  SiTailwindcss,
  SiTypescript,
  SiWebflow,
} from "react-icons/si";
import { VscVscode } from "react-icons/vsc";

function AdobeMark({ letters }: { letters: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="w-4 h-4 shrink-0"
      aria-hidden="true"
    >
      <rect
        x="1.5"
        y="1.5"
        width="21"
        height="21"
        rx="4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <text
        x="12"
        y="15.8"
        textAnchor="middle"
        fill="currentColor"
        fontSize="10.5"
        fontWeight="700"
        fontFamily="system-ui, -apple-system, sans-serif"
      >
        {letters}
      </text>
    </svg>
  );
}

interface ToolDef {
  name: string;
  aliases: string[];
  icon: ComponentType<{ className?: string }>;
}

export const KNOWN_TOOLS: ToolDef[] = [
  {
    name: "Adobe Photoshop",
    aliases: ["adobe photoshop", "photoshop", "ps"],
    icon: () => <AdobeMark letters="Ps" />,
  },
  {
    name: "Adobe Illustrator",
    aliases: ["adobe illustrator", "illustrator", "ai"],
    icon: () => <AdobeMark letters="Ai" />,
  },
  {
    name: "Adobe Premiere Pro",
    aliases: ["adobe premiere pro", "premiere pro", "premiere", "pr"],
    icon: () => <AdobeMark letters="Pr" />,
  },
  {
    name: "Adobe After Effects",
    aliases: ["adobe after effects", "after effects", "ae"],
    icon: () => <AdobeMark letters="Ae" />,
  },
  {
    name: "Adobe InDesign",
    aliases: ["adobe indesign", "indesign", "id"],
    icon: () => <AdobeMark letters="Id" />,
  },
  {
    name: "Adobe Lightroom",
    aliases: ["adobe lightroom", "lightroom", "lr"],
    icon: () => <AdobeMark letters="Lr" />,
  },
  {
    name: "Figma",
    aliases: ["figma"],
    icon: SiFigma,
  },
  {
    name: "Blender",
    aliases: ["blender"],
    icon: SiBlender,
  },
  {
    name: "DaVinci Resolve",
    aliases: ["davinci resolve", "davinci", "resolve"],
    icon: SiDavinciresolve,
  },
  {
    name: "Visual Studio Code",
    aliases: ["visual studio code", "vs code", "vscode"],
    icon: VscVscode,
  },
  {
    name: "HTML",
    aliases: ["html", "html5"],
    icon: SiHtml5,
  },
  {
    name: "CSS",
    aliases: ["css", "css3"],
    icon: SiCss,
  },
  {
    name: "JavaScript",
    aliases: ["javascript", "js"],
    icon: SiJavascript,
  },
  {
    name: "TypeScript",
    aliases: ["typescript", "ts"],
    icon: SiTypescript,
  },
  {
    name: "React",
    aliases: ["react", "reactjs", "react.js"],
    icon: SiReact,
  },
  {
    name: "Next.js",
    aliases: ["next.js", "nextjs", "next"],
    icon: SiNextdotjs,
  },
  {
    name: "Tailwind CSS",
    aliases: ["tailwind css", "tailwind", "tailwindcss"],
    icon: SiTailwindcss,
  },
  {
    name: "Supabase",
    aliases: ["supabase"],
    icon: SiSupabase,
  },
  {
    name: "Framer",
    aliases: ["framer"],
    icon: SiFramer,
  },
  {
    name: "Webflow",
    aliases: ["webflow"],
    icon: SiWebflow,
  },
  {
    name: "Node.js",
    aliases: ["node.js", "nodejs", "node"],
    icon: SiNodedotjs,
  },
  {
    name: "Git",
    aliases: ["git"],
    icon: SiGit,
  },
];

function findTool(name: string): ToolDef | undefined {
  const key = name.trim().toLowerCase();
  return KNOWN_TOOLS.find(
    (t) => t.name.toLowerCase() === key || t.aliases.includes(key)
  );
}

export function ToolIcon({ name }: { name: string }) {
  const match = findTool(name);
  if (!match) {
    return (
      <TbTool
        className="w-4 h-4 shrink-0 text-[var(--muted)]"
        strokeWidth={1.75}
        aria-hidden="true"
      />
    );
  }
  const Icon = match.icon;
  return (
    <span className="inline-flex items-center justify-center shrink-0 text-current" aria-hidden="true">
      <Icon className="w-4 h-4" />
    </span>
  );
}

export default function ToolBadge({ name }: { name: string }) {
  return (
    <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)]/70 font-mono text-[11px] text-[var(--foreground)] transition-colors duration-200 hover:border-[var(--foreground)]/30 hover:bg-[var(--hover)]">
      <ToolIcon name={name} />
      <span>{name}</span>
    </span>
  );
}
