import { memo, useMemo } from "react";
import { useCertificates } from "@/hooks/use-portfolio";
import { CyberCard } from "@/components/CyberCard";
import { motion } from "framer-motion";
import { Loader2, Award } from "lucide-react";
import { BeamsBackground } from "@/components/ui/beams-background";

const headingAnim    = { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 } };
const headingTransit = { duration: 0.55, ease: [0.25, 0.46, 0.45, 0.94] as const };

// Fallback certs at module scope — never re-allocated on re-renders
const FALLBACK_CERTS = [
  {
    id:       1,
    title:    "Cyber Security Fundamentals",
    imageUrl: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&h=450&q=75&auto=format&fit=crop",
  },
  {
    id:       2,
    title:    "Python Specialization",
    imageUrl: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&h=450&q=75&auto=format&fit=crop",
  },
  {
    id:       3,
    title:    "Data Science Professional",
    imageUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=450&q=75&auto=format&fit=crop",
  },
  {
    id:       4,
    title:    "Ethical Hacking",
    imageUrl: "https://images.unsplash.com/photo-1563206767-5b1d972d9fb7?w=800&h=450&q=75&auto=format&fit=crop",
  },
];

export default memo(function Certificates() {
  const { data: certificates, isLoading } = useCertificates();

  // useMemo: derived list only recomputes when the API response changes.
  const displayCerts = useMemo(
    () => (certificates && certificates.length > 0 ? certificates : FALLBACK_CERTS),
    [certificates]
  );

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center text-primary" style={{ minHeight: "100vh" }}>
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
          <h1 className="text-4xl md:text-6xl font-display text-transparent bg-clip-text bg-gradient-to-r from-accent to-purple-400 mb-4">
            Certifications
          </h1>
          <div className="h-1 w-32 bg-gradient-to-r from-accent to-transparent" />
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {displayCerts.map((cert, index) => (
            <CyberCard
              key={cert.id}
              delay={index * 0.1}
              className="group overflow-hidden p-0 border-0"
            >
              <div
                className="relative aspect-video overflow-hidden"
                style={{ minHeight: "225px", contain: "layout" }}
              >
                <img
                  src={cert.imageUrl}
                  alt={cert.title}
                  // First image loads eagerly (likely above fold); rest are lazy
                  loading={index === 0 ? "eager" : "lazy"}
                  decoding="async"
                  // fetchpriority (lowercase) avoids React "unknown prop" warning
                  {...(index === 0 ? { fetchpriority: "high" } : { fetchpriority: "low" })}
                  // Explicit dimensions prevent cumulative layout shift (CLS = 0)
                  width={800}
                  height={450}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  style={{ willChange: "transform", transform: "translateZ(0)" }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

                <div className="absolute bottom-0 left-0 p-6 w-full">
                  <div className="flex items-center gap-2 text-accent mb-2">
                    <Award className="w-5 h-5" />
                    <span className="text-xs font-mono uppercase tracking-widest">Verified Credential</span>
                  </div>
                  <h3 className="text-2xl font-display text-white">{cert.title}</h3>
                </div>

                <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 mix-blend-overlay" />
              </div>
            </CyberCard>
          ))}
        </div>
      </div>
    </BeamsBackground>
  );
});
