import { memo, useMemo } from "react";
import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface CyberCardProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  title?: string;
}

// memo: CyberCard is rendered inside lists (Skills, Projects, Certificates).
// Without memo every parent re-render would re-animate all cards simultaneously,
// causing a cascade of GPU layer promotions. memo short-circuits re-renders when
// the card's props haven't changed (stable children + same delay).
export const CyberCard = memo(function CyberCard({ children, className, delay = 0, title }: CyberCardProps) {
  // useMemo: avoids allocating a new style object on every render,
  // which would cause motion.div to see a "changed" prop and re-run its
  // style diffing logic unnecessarily.
  const cardStyle = useMemo(
    () => ({
      willChange: "opacity, transform",
      transform:  "translateZ(0)",
      perspective: "1000px",
      contain:    "layout",
    }),
    []
  );

  // useMemo: transition object is derived only from the `delay` prop.
  // Stable reference prevents framer-motion from recalculating the tween
  // on unrelated parent re-renders.
  const cardTransition = useMemo(
    () => ({ duration: 0.45, delay, ease: [0.25, 0.46, 0.45, 0.94] as const }),
    [delay]
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={cardTransition}
      style={cardStyle}
      className={cn(
        "relative group bg-card/50 border border-primary/20 p-6 rounded-lg overflow-hidden backdrop-blur-sm",
        "hover:border-primary/50 hover:shadow-[0_0_30px_rgba(0,255,0,0.1)]",
        "transition-[border-color,box-shadow] duration-300 ease-in-out",
        className
      )}
    >
      {/* Corner accents — opacity only, zero layout impact */}
      <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-primary opacity-50 group-hover:opacity-100 transition-opacity duration-200" />
      <div className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-primary opacity-50 group-hover:opacity-100 transition-opacity duration-200" />
      <div className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 border-primary opacity-50 group-hover:opacity-100 transition-opacity duration-200" />
      <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-primary opacity-50 group-hover:opacity-100 transition-opacity duration-200" />

      {/* Scanline — transform only, GPU composited */}
      <div
        className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/5 to-transparent -translate-y-full group-hover:translate-y-full transition-transform duration-1000 ease-in-out pointer-events-none"
        style={{ willChange: "transform" }}
      />

      {title && (
        <div className="mb-4 pb-2 border-b border-white/10 flex justify-between items-center">
          <h3 className="text-xl font-display text-primary">{title}</h3>
          <div className="flex gap-1">
            <div className="w-2 h-2 rounded-full bg-red-500/50" />
            <div className="w-2 h-2 rounded-full bg-yellow-500/50" />
            <div className="w-2 h-2 rounded-full bg-green-500/50" />
          </div>
        </div>
      )}

      {children}
    </motion.div>
  );
});
