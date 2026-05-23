import curriculum from "../mba_ai_quant_trading_full_curriculum.md?raw";

export type CourseSection = {
  title: string;
  body: string[];
};

export type CourseModule = {
  id: string;
  number?: number;
  title: string;
  semester: string;
  sections: CourseSection[];
};

export type ProgramMeta = {
  title: string;
  subtitle: string;
  instructor: string;
  overview: string[];
  certifications: string[];
  pricing: CourseSection[];
  positioning: string[];
};

const cleanTitle = (value: string) =>
  value.replace(/^#+\s*/, "").replace(/\s+—\s+/g, " - ").trim();

const isDivider = (line: string) => /^-{3,}$/.test(line.trim());

const pushBodyLine = (section: CourseSection | undefined, line: string) => {
  if (!section || isDivider(line)) return;
  const trimmed = line.trim();
  if (trimmed) section.body.push(trimmed.replace(/^- /, ""));
};

export function parseCurriculum(markdown = curriculum) {
  const lines = markdown.split(/\r?\n/);
  const title = cleanTitle(lines.find((line) => line.startsWith("# ")) ?? "");
  const subtitle = cleanTitle(lines.find((line) => line.startsWith("## Complete")) ?? "");
  const instructorIndex = lines.findIndex((line) => line.includes("Lead Instructor"));
  const instructor = cleanTitle(lines[instructorIndex + 1] ?? "");

  const modules: CourseModule[] = [];
  const pricing: CourseSection[] = [];
  const certifications: string[] = [];
  const overview: string[] = [];
  const positioning: string[] = [];

  let semester = "Program";
  let activeModule: CourseModule | undefined;
  let activeSection: CourseSection | undefined;
  let region: "overview" | "certifications" | "pricing" | "positioning" | undefined;
  let pricingSection: CourseSection | undefined;

  for (const line of lines) {
    const trimmed = line.trim();

    if (trimmed === "# PROGRAM OVERVIEW") {
      region = "overview";
      activeModule = undefined;
      activeSection = undefined;
      continue;
    }

    if (trimmed === "# CERTIFICATIONS") {
      region = "certifications";
      activeModule = undefined;
      activeSection = undefined;
      continue;
    }

    if (trimmed === "# PRICING STRUCTURE") {
      region = "pricing";
      activeModule = undefined;
      activeSection = undefined;
      continue;
    }

    if (trimmed === "# OFFICIAL POSITIONING") {
      region = "positioning";
      activeModule = undefined;
      activeSection = undefined;
      pricingSection = undefined;
      continue;
    }

    if (/^# SEMESTER \d+/.test(trimmed)) {
      semester = cleanTitle(trimmed);
      region = undefined;
      activeModule = undefined;
      activeSection = undefined;
      continue;
    }

    const moduleMatch = trimmed.match(/^# (MODULE \d+|ELITE BONUS MODULE)(?:\s+—\s+|\s+)(.*)$/);
    if (moduleMatch) {
      const number = moduleMatch[1].match(/\d+/)?.[0];
      activeModule = {
        id: number ? `module-${number}` : moduleMatch[2].toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        number: number ? Number(number) : undefined,
        title: cleanTitle(moduleMatch[2] || moduleMatch[1]),
        semester,
        sections: [],
      };
      modules.push(activeModule);
      activeSection = undefined;
      region = undefined;
      continue;
    }

    if (trimmed === "# FINAL THESIS") {
      activeModule = {
        id: "final-thesis",
        title: "AI Hedge Fund Capstone",
        semester: "Final Thesis",
        sections: [],
      };
      modules.push(activeModule);
      activeSection = undefined;
      region = undefined;
      continue;
    }

    if (trimmed.startsWith("## ") && activeModule) {
      activeSection = { title: cleanTitle(trimmed), body: [] };
      activeModule.sections.push(activeSection);
      continue;
    }

    if (trimmed.startsWith("### ") && activeModule) {
      activeSection = { title: cleanTitle(trimmed), body: [] };
      activeModule.sections.push(activeSection);
      continue;
    }

    if (trimmed.startsWith("## ") && region === "pricing") {
      pricingSection = { title: cleanTitle(trimmed), body: [] };
      pricing.push(pricingSection);
      continue;
    }

    if (activeModule) {
      pushBodyLine(activeSection, line);
      continue;
    }

    if (region === "overview") {
      if (trimmed && !isDivider(trimmed)) overview.push(trimmed.replace(/^- /, ""));
    }

    if (region === "certifications" && trimmed.startsWith("- ")) {
      certifications.push(trimmed.replace(/^- /, ""));
    }

    if (region === "pricing") {
      pushBodyLine(pricingSection, line);
    }

    if (region === "positioning" && trimmed && !isDivider(trimmed)) {
      positioning.push(trimmed.replace(/^- /, ""));
    }
  }

  const semesters = Array.from(new Set(modules.map((module) => module.semester)));

  return {
    meta: { title, subtitle, instructor, overview, certifications, pricing, positioning },
    modules,
    semesters,
    raw: markdown,
  };
}

export const course = parseCurriculum();
