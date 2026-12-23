import type { ComponentType } from "react";
import { WrenchScrewdriverIcon } from "@heroicons/react/24/outline";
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

function AdobeMark({
  letters,
  bg,
  fg,
}: {
  letters: string;
  bg: string;
  fg: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="w-4 h-4 shrink-0 rounded-[3px]"
      aria-hidden="true"
    >
      <rect width="24" height="24" rx="4" fill={bg} />
      <text
        x="12"
        y="16.2"
        textAnchor="middle"
        fill={fg}
        fontSize="11.5"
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
  color?: string;
}

export const KNOWN_TOOLS: ToolDef[] = [
  {
    name: "Adobe Photoshop",
    aliases: ["adobe photoshop", "photoshop", "ps"],
    icon: () => <AdobeMark letters="Ps" bg="#001E36" fg="#31A8FF" />,
  },
  {
    name: "Adobe Illustrator",
    aliases: ["adobe illustrator", "illustrator", "ai"],
    icon: () => <AdobeMark letters="Ai" bg="#330000" fg="#FF9A00" />,
  },
  {
    name: "Adobe Premiere Pro",
    aliases: ["adobe premiere pro", "premiere pro", "premiere", "pr"],
    icon: () => <AdobeMark letters="Pr" bg="#00005B" fg="#9999FF" />,
  },
  {
    name: "Adobe After Effects",
    aliases: ["adobe after effects", "after effects", "ae"],
    icon: () => <AdobeMark letters="Ae" bg="#00005B" fg="#9999FF" />,
  },
  {
    name: "Adobe InDesign",
    aliases: ["adobe indesign", "indesign", "id"],
    icon: () => <AdobeMark letters="Id" bg="#49021F" fg="#FF3366" />,
  },
  {
    name: "Adobe Lightroom",
    aliases: ["adobe lightroom", "lightroom", "lr"],
    icon: () => <AdobeMark letters="Lr" bg="#001E36" fg="#31A8FF" />,
  },
  {
    name: "Figma",
    aliases: ["figma"],
    icon: SiFigma,
    color: "text-[#F24E1E]",
  },
  {
    name: "Blender",
    aliases: ["blender"],
    icon: SiBlender,
    color: "text-[#EA7600]",
  },
  {
    name: "DaVinci Resolve",
    aliases: ["davinci resolve", "davinci", "resolve"],
    icon: SiDavinciresolve,
    color: "text-[#FF5F56]",
  },
  {
    name: "Visual Studio Code",
    aliases: ["visual studio code", "vs code", "vscode"],
    icon: VscVscode,
    color: "text-[#007ACC]",
  },
  {
    name: "HTML",
    aliases: ["html", "html5"],
    icon: SiHtml5,
    color: "text-[#E34F26]",
  },
  {
    name: "CSS",
    aliases: ["css", "css3"],
    icon: SiCss,
    color: "text-[#1572B6]",
  },
  {
    name: "JavaScript",
    aliases: ["javascript", "js"],
    icon: SiJavascript,
    color: "text-[#F7DF1E]",
  },
  {
    name: "TypeScript",
    aliases: ["typescript", "ts"],
    icon: SiTypescript,
    color: "text-[#3178C6]",
  },
  {
    name: "React",
    aliases: ["react", "reactjs", "react.js"],
    icon: SiReact,
    color: "text-[#61DAFB]",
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
    color: "text-[#06B6D4]",
  },
  {
    name: "Supabase",
    aliases: ["supabase"],
    icon: SiSupabase,
    color: "text-[#3ECF8E]",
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
    color: "text-[#146EF5]",
  },
  {
    name: "Node.js",
    aliases: ["node.js", "nodejs", "node"],
    icon: SiNodedotjs,
    color: "text-[#339933]",
  },
  {
    name: "Git",
    aliases: ["git"],
    icon: SiGit,
    color: "text-[#F05032]",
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
      <WrenchScrewdriverIcon
        className="w-4 h-4 shrink-0 text-[var(--muted)]"
        aria-hidden="true"
      />
    );
  }
  const Icon = match.icon;
  return (
    <span className={`inline-flex items-center justify-center shrink-0 ${match.color || ""}`} aria-hidden="true">
      <Icon className="w-4 h-4" />
    </span>
  );
}

export default function ToolBadge({ name }: { name: string }) {
  return (
    <span className="inline-flex items-center gap-2 px-3 py-1.5 border border-[var(--border)] bg-[var(--surface)]/60 font-mono text-[11px] text-[var(--foreground)]">
      <ToolIcon name={name} />
      <span>{name}</span>
    </span>
  );
}
