import { memo, useMemo } from "react";
import { motion } from "framer-motion";
import { CyberCard } from "@/components/CyberCard";
import { GraduationCap, Shield, Cpu, Code, Award } from "lucide-react";
import { BeamsBackground } from "@/components/ui/beams-background";

const fadeUp = {
  hidden:   { opacity: 0, y: 24 },
  visible:  (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay, ease: [0.25, 0.46, 0.45, 0.94] as const },
  }),
};

export default memo(function About() {
  // useMemo: array of icon+label objects is a constant derived from no props/state.
  // Without memo the array is re-allocated every render, causing the .map() to
  // produce new <div> elements each time and triggering unnecessary DOM diffing.
  const specialisms = useMemo(() => [
    { Icon: Cpu,    label: "IoT Systems"   },
    { Icon: Shield, label: "Cyber Security" },
    { Icon: Code,   label: "Blockchain"    },
    { Icon: Award,  label: "Full Stack Dev" },
  ], []);

  return (
    <BeamsBackground>
      <div className="min-h-screen pt-24 pb-32 px-4 container mx-auto">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          custom={0}
          className="max-w-4xl mx-auto"
          style={{ willChange: "opacity, transform" }}
        >
          <h1 className="text-4xl md:text-6xl font-display text-white mb-8">
            About <span className="text-primary">Me</span>
          </h1>

          <div className="grid md:grid-cols-3 gap-8 mb-12">
            <div className="md:col-span-2">
              <CyberCard className="h-full">
                <p className="text-gray-300 font-mono leading-relaxed mb-6">
                  I am a computer science engineering student specializing in IoT, Cyber Security, and
                  Blockchain technology. I focus on building secure smart applications and exploring the
                  intersection of distributed ledgers and network security.
                </p>
                <div className="grid grid-cols-2 gap-4">
                  {specialisms.map(({ Icon, label }) => (
                    <div key={label} className="flex items-center gap-2 text-gray-400">
                      <Icon className="text-primary w-4 h-4" />
                      <span className="text-sm">{label}</span>
                    </div>
                  ))}
                </div>
              </CyberCard>
            </div>

            <motion.div
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              custom={0.15}
              className="space-y-4"
              style={{ willChange: "opacity, transform" }}
            >
              <h2 className="text-xl font-display text-white">Education</h2>
              <CyberCard className="border-l-4 border-primary">
                <div className="flex items-start gap-4">
                  <GraduationCap className="text-primary w-8 h-8 mt-1 shrink-0" />
                  <div>
                    <h3 className="text-white font-bold text-sm uppercase">B.Tech CSE</h3>
                    <p className="text-gray-400 text-xs">IoT & CyberSecurity (Blockchain)</p>
                    <p className="text-primary font-bold text-xs mt-2">CGPA: 7.80</p>
                    <p className="text-gray-500 text-[10px] mt-1 italic">
                      Annasheb Dange College of Engineering, Ashta
                    </p>
                    <p className="text-gray-500 text-[10px]">Expected 2025</p>
                  </div>
                </div>
              </CyberCard>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </BeamsBackground>
  );
});
