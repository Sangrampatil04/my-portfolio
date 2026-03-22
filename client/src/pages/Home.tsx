import { memo, useCallback, useState, Suspense, lazy } from "react";
import { motion } from "framer-motion";

const Spline = lazy(() => import("@splinetool/react-spline"));

const Loader = memo(function Loader() {
  return (
    <div className="flex items-center justify-center w-full h-full">
      <div className="w-10 h-10 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
    </div>
  );
});

// Stable animation objects defined outside the component so they are never
// re-created on re-renders, preventing framer-motion from restarting tweens.
const pageAnim    = { initial: { opacity: 0 }, animate: { opacity: 1 } };
const pageTransit = { duration: 0.6, ease: "easeOut" as const };
const cardAnim    = { initial: { opacity: 0, x: -24 }, animate: { opacity: 1, x: 0 } };
const cardTransit = { duration: 0.7, delay: 0.15, ease: [0.25, 0.46, 0.45, 0.94] as const };

// memo: Home unmounts on route change and remounts when navigated back.
// memo prevents spurious re-renders from parent context changes while mounted.
export default memo(function Home() {
  const [splineReady, setSplineReady] = useState(false);

  // useCallback: passed to Spline's onLoad — stable reference prevents Spline
  // from treating it as a "new" handler and re-registering its listener.
  const handleSplineLoad = useCallback(() => setSplineReady(true), []);

  return (
    <motion.div
      {...pageAnim}
      transition={pageTransit}
      className="relative w-full h-screen overflow-hidden bg-background"
    >
      <div className="absolute inset-0 bg-[linear-gradient(rgba(0,255,0,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,0,0.02)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />

      <div className="absolute inset-0 z-10 flex flex-col md:flex-row items-center p-0 pointer-events-none">
        <motion.div
          {...cardAnim}
          transition={cardTransit}
          className="bg-black/40 p-8 rounded-xl backdrop-blur-md border-l-4 border-primary shadow-2xl pointer-events-auto max-w-xl md:w-1/3 m-8 md:ml-24"
          style={{ willChange: "opacity, transform" }}
        >
          <h1 className="text-4xl md:text-5xl font-display text-white mb-4">
            Sangram Rajendra <br />
            <span className="text-primary text-glow">Patil</span>
          </h1>
          <p className="font-mono text-base md:text-lg text-gray-300 leading-relaxed mb-6">
            Full Stack Python Developer | Data Analysis | <br />
            Junior Cyber Security Analyst
          </p>
          <div className="flex gap-4">
            <div className="h-1 w-12 bg-primary rounded-full shadow-[0_0_8px_var(--primary)]" />
            <div className="h-1 w-4 bg-secondary rounded-full" />
            <div className="h-1 w-2 bg-accent rounded-full" />
          </div>
        </motion.div>

        <div className="flex-1 w-full h-full pointer-events-auto relative overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center">
            {!splineReady && <Loader />}
            <motion.div
              animate={{ opacity: splineReady ? 1 : 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="absolute inset-0"
              style={{ willChange: "opacity" }}
            >
              <Suspense fallback={null}>
                <Spline
                  scene="https://prod.spline.design/PyzDhpQ9E5f1E3MT/scene.splinecode"
                  className="w-full h-full scale-[1.1] md:scale-[1.3]"
                  onLoad={handleSplineLoad}
                />
              </Suspense>
            </motion.div>
          </div>
        </div>
      </div>
    </motion.div>
  );
});
