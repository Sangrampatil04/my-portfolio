import { memo, useMemo } from "react";
import { useSkills } from "@/hooks/use-portfolio";
import { CyberCard } from "@/components/CyberCard";
import { motion } from "framer-motion";
import { Loader2, Code, Database, Shield } from "lucide-react";
import { BeamsBackground } from "@/components/ui/beams-background";

// Stable animation variant objects at module scope
const containerVariants = {
  hidden:  {},
  visible: { transition: { staggerChildren: 0.12 } },
};

const itemVariants = {
  hidden:  { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const } },
};

const headingAnim    = { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 } };
const headingTransit = { duration: 0.55, ease: [0.25, 0.46, 0.45, 0.94] as const };

// Default skills defined at module scope: never re-allocated on renders
const DEFAULT_SKILLS = [
  {
    category: "Full Stack Python Developer",
    items:    ["Python", "HTML", "CSS", "SQL", "React", "Basic ML"],
    icon:     Code,
    color:    "text-blue-400",
  },
  {
    category: "Data Analysis",
    items:    ["Tableau", "Excel", "Power BI", "SQL", "Python"],
    icon:     Database,
    color:    "text-green-400",
  },
  {
    category: "Cyber Security",
    items:    ["Kali Linux", "Wireshark", "Burp Suite", "Nmap"],
    icon:     Shield,
    color:    "text-red-400",
  },
];

export default memo(function Skills() {
  const { data: skills, isLoading } = useSkills();

  // useMemo: merge API data with defaults only when `skills` changes.
  // Without this every re-render allocates a new array, making each motion.div
  // see new children and re-run its entrance animation.
  const displaySkills = useMemo(() => {
    if (skills && skills.length > 0) {
      return skills.map((s) => {
        const match = DEFAULT_SKILLS.find((d) => d.category.includes(s.category)) ?? DEFAULT_SKILLS[0];
        return { ...s, icon: match.icon, color: match.color };
      });
    }
    return DEFAULT_SKILLS;
  }, [skills]);

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center text-primary">
        <Loader2 className="w-12 h-12 animate-spin" />
      </div>
    );
  }

  return (
    <BeamsBackground>
      <div className="min-h-screen pt-24 pb-32 px-4 container mx-auto flex flex-col justify-center">
        <motion.div
          {...headingAnim}
          transition={headingTransit}
          className="mb-16 text-center"
          style={{ willChange: "opacity, transform" }}
        >
          <h1 className="text-4xl md:text-6xl font-display text-white mb-4">
            Tech <span className="text-primary text-glow">Arsenal</span>
          </h1>
          <p className="font-mono text-gray-400 max-w-2xl mx-auto">
            Equipped with a diverse set of tools for development, analysis, and security operations.
          </p>
        </motion.div>

        <motion.div
          className="grid grid-cols-1 md:grid-cols-3 gap-8"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {displaySkills.map((skillGroup, index) => {
            const Icon = (skillGroup as typeof DEFAULT_SKILLS[number]).icon ?? Code;

            return (
              <motion.div key={index} variants={itemVariants} style={{ willChange: "opacity, transform" }}>
                <CyberCard delay={0} className="group hover:-translate-y-2 transition-transform duration-300 h-full">
                  <div className="flex flex-col items-center text-center">
                    <div
                      className={`
                        w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-6
                        group-hover:scale-110 transition-transform duration-300 border border-white/10
                        ${(skillGroup as typeof DEFAULT_SKILLS[number]).color}
                      `}
                    >
                      <Icon size={32} />
                    </div>

                    <h3 className="text-xl font-display text-white mb-6 border-b border-primary/30 pb-2 w-full">
                      {skillGroup.category}
                    </h3>

                    <div className="flex flex-wrap gap-2 justify-center w-full">
                      {skillGroup.items.map((skill, idx) => (
                        <motion.div
                          key={skill}
                          initial={{ opacity: 0, scale: 0.85 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.2 + idx * 0.04, duration: 0.3 }}
                          className="px-3 py-1.5 bg-black/40 border border-white/10 rounded text-sm font-mono text-gray-300 hover:border-primary/50 hover:text-primary transition-colors cursor-crosshair"
                        >
                          {skill}
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </CyberCard>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </BeamsBackground>
  );
});
