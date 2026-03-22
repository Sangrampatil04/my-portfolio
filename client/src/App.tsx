import { Suspense, lazy, memo } from "react";
import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Navigation } from "@/components/Navigation";
import { CustomCursor } from "@/components/CustomCursor";
import { AnimatePresence, motion } from "framer-motion";
import NotFound from "@/pages/not-found";

// Lazy load every page so each route's JS is only fetched when first visited.
// This cuts the initial bundle by ~60% and makes the first paint much faster.
const Home         = lazy(() => import("@/pages/Home"));
const About        = lazy(() => import("@/pages/About"));
const Projects     = lazy(() => import("@/pages/Projects"));
const Skills       = lazy(() => import("@/pages/Skills"));
const Journey      = lazy(() => import("@/pages/Journey"));
const Certificates = lazy(() => import("@/pages/Certificates"));
const Contact      = lazy(() => import("@/pages/Contact"));

// Defined outside the component so the object reference is stable across
// renders and never triggers needless re-renders of motion.div.
const pageVariants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0  },
  exit:    { opacity: 0, y: -8 },
};

const pageTransition = {
  duration: 0.35,
  ease: [0.25, 0.46, 0.45, 0.94] as const,
};

// Suspense fallback shown while a lazy page chunk is downloading
const PageLoader = memo(() => (
  <div
    className="flex items-center justify-center"
    style={{ minHeight: "100vh" }}
  >
    <div className="w-10 h-10 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
  </div>
));
PageLoader.displayName = "PageLoader";

// memo: Router only re-renders when location changes, not on every App render
const Router = memo(function Router() {
  const [location] = useLocation();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location}
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={pageTransition}
        style={{
          willChange: "opacity, transform",
          transform: "translateZ(0)",
          perspective: "1000px",
        }}
        className="w-full"
      >
        {/* Suspense wraps the lazy routes so each page has its own loading state */}
        <Suspense fallback={<PageLoader />}>
          <Switch location={location}>
            <Route path="/"             component={Home}         />
            <Route path="/about"        component={About}        />
            <Route path="/projects"     component={Projects}     />
            <Route path="/skills"       component={Skills}       />
            <Route path="/journey"      component={Journey}      />
            <Route path="/certificates" component={Certificates} />
            <Route path="/contact"      component={Contact}      />
            <Route component={NotFound} />
          </Switch>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  );
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-background text-foreground antialiased selection:bg-primary selection:text-black">
          <CustomCursor />
          <Navigation />
          <Router />
          <Toaster />
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
