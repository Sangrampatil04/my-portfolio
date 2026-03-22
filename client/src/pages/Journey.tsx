import { memo, useMemo } from "react";
import { motion } from "framer-motion";
import { CyberCard } from "@/components/CyberCard";
import { BeamsBackground } from "@/components/ui/beams-background";

const headingAnim    = { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 } };
const headingTransit = { duration: 0.55, ease: [0.25, 0.46, 0.45, 0.94] as const };

export default memo(function Journey() {
  // useMemo: steps array is a constant derived from no props or state.
  // Defining it here (not at module scope) lets us keep it co-located with
  // the component while still ensuring it is only allocated once per mount.
  const steps = useMemo(
    () => [
      {
        year:        "2027",
        title:       "B.Tech in CSE (IOT & Cyber Security including Blockchain Technology)",
        description: "Specializing in cutting-edge security and decentralized systems.",
        institution: "Annasheb dange colllege of engineering and technology ashta",
      },
      {
        year:        "2022",
        title:       "12th HSC",
        description: "Completed higher secondary education with 60%.",
        institution: "Yashwantrao chavan warana mahavidyalay warananagar",
      },
      {
        year:        "2020",
        title:       "SSC 10th",
        description: "Completed secondary school education with 75%.",
        institution: "Shree Warana Vidyalay Waranagar",
      },
    ],
    []
  );

  return (
    <BeamsBackground>
      <div className="min-h-screen pt-24 pb-32 px-4 container mx-auto">
        <motion.div
          {...headingAnim}
          transition={headingTransit}
          className="mb-12"
          style={{ willChange: "opacity, transform" }}
        >
          <h1 className="text-4xl md:text-6xl font-display text-primary mb-4">
            My <span className="text-white">Journey</span>
          </h1>
          <div className="h-1 w-32 bg-gradient-to-r from-secondary to-transparent" />
        </motion.div>

        <div className="relative max-w-4xl mx-auto">
          <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary/50 via-secondary/50 to-transparent transform md:-translate-x-1/2" />

          <div className="space-y-12">
            {steps.map((step, index) => {
              const isEven = index % 2 === 0;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: isEven ? -40 : 40 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.55, delay: index * 0.1, ease: [0.25, 0.46, 0.45, 0.94] as const }}
                  className={`flex flex-col md:flex-row items-start ${isEven ? "md:flex-row-reverse" : ""} gap-8 relative`}
                  style={{ willChange: "opacity, transform" }}
                >
                  <div className="absolute left-4 md:left-1/2 w-4 h-4 bg-background border-2 border-primary rounded-full transform -translate-x-1/2 mt-6 z-10 shadow-[0_0_10px_var(--primary)]" />

                  <div className="flex-1 w-full pl-12 md:pl-0">
                    <CyberCard className="w-full">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-primary font-mono text-xl font-bold">{step.year}</span>
                        <div className="h-px flex-1 bg-white/10" />
                      </div>
                      <h3 className="text-xl font-display text-white mb-1">{step.title}</h3>
                      <p className="text-primary text-sm font-bold mb-2">{step.institution}</p>
                      <p className="text-gray-400 font-mono text-sm">{step.description}</p>
                    </CyberCard>
                  </div>

                  <div className="hidden md:block flex-1" />
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </BeamsBackground>
  );
});
