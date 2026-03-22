import { memo, useMemo } from "react";
import { useProjects } from "@/hooks/use-portfolio";
import { CyberCard } from "@/components/CyberCard";
import { motion } from "framer-motion";
import { Loader2, ExternalLink, Github } from "lucide-react";
import { BeamsBackground } from "@/components/ui/beams-background";

// Fallback data defined at module scope — never re-allocated on renders
const FALLBACK_PROJECTS = [
  {
    id: 1,
    title: "Medical Shop Management",
    description:
      "A comprehensive system for managing pharmacy inventory, billing, and supplier records with real-time stock alerts.",
    technologies: ["Python", "SQL", "Tkinter"],
    link: "#",
  },
  {
    id: 2,
    title: "Task Manager",
    description:
      "Secure task organization tool with user authentication and encrypted data storage.",
    technologies: ["React", "Node.js", "MongoDB"],
    link: "#",
  },
];

const headingAnim    = { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 } };
const headingTransit = { duration: 0.55, ease: [0.25, 0.46, 0.45, 0.94] as const };

export default memo(function Projects() {
  const { data: projects, isLoading } = useProjects();

  // useMemo: derived list depends only on the API response.
  // Without memo, every keystroke on the page (hover states, etc.) that causes
  // a re-render would re-evaluate the fallback merge and allocate a new array,
  // causing all CyberCards to see new "project" objects and re-render.
  const displayProjects = useMemo(
    () => (projects && projects.length > 0 ? projects : FALLBACK_PROJECTS),
    [projects]
  );

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center text-primary">
        <Loader2 className="w-12 h-12 animate-spin" />
      </div>
    );
  }

  return (
    <BeamsBackground>
      <div className="min-h-screen pt-24 pb-32 px-4 container mx-auto">
        <motion.div
          {...headingAnim}
          transition={headingTransit}
          className="mb-12"
          style={{ willChange: "opacity, transform" }}
        >
          <h1 className="text-4xl md:text-6xl font-display text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary mb-4">
            Project <span className="text-white">Directory</span>
          </h1>
          <div className="h-1 w-32 bg-gradient-to-r from-secondary to-transparent" />
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayProjects.map((project, index) => (
            <CyberCard
              key={project.id}
              title={project.title}
              delay={index * 0.1}
              className="flex flex-col h-full"
            >
              <div className="flex-1">
                <p className="text-gray-400 font-mono text-sm mb-6 leading-relaxed">
                  {project.description}
                </p>
                <div className="flex flex-wrap gap-2 mb-6">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="px-2 py-1 text-xs font-bold text-secondary bg-secondary/10 border border-secondary/20 rounded"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-white/5 flex justify-end gap-3">
                <button className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded transition-colors">
                  <Github size={20} />
                </button>
                <a
                  href={project.link || "#"}
                  className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary border border-primary/20 rounded hover:bg-primary/20 transition-all font-mono text-sm group"
                >
                  <span>View Project</span>
                  <ExternalLink
                    size={14}
                    className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform"
                  />
                </a>
              </div>
            </CyberCard>
          ))}
        </div>
      </div>
    </BeamsBackground>
  );
});
