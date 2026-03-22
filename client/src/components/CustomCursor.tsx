import { memo, useEffect, useMemo, useRef, useState } from "react";
import { motion, useSpring, useMotionValue, type MotionValue } from "framer-motion";
// FaShieldAlt and FaTerminal removed — only the first 3 icons are ever rendered
import { FaPython, FaReact, FaDatabase } from "react-icons/fa";

// ─── TrailingIcon ────────────────────────────────────────────────────────────
// memo: re-renders only when mouseX/mouseY identity changes (never, they are
// stable MotionValue refs) or when isMoving flips.
const TrailingIcon = memo(function TrailingIcon({
  Icon,
  index,
  mouseX,
  mouseY,
  isMoving,
}: {
  Icon: React.ComponentType<{ size?: number }>;
  index: number;
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
  isMoving: boolean;
}) {
  // useMemo: springConfig object is stable; recreating it every render would
  // force useSpring to reset the animation from scratch each time.
  const springConfig = useMemo(
    () => ({ damping: 30 + index * 6, stiffness: 130 - index * 12, restDelta: 0.5 }),
    [index]
  );
  const x = useSpring(mouseX, springConfig);
  const y = useSpring(mouseY, springConfig);

  const colors = ["text-primary", "text-blue-400", "text-purple-400"];
  const colorClass = colors[index % colors.length];

  // useMemo: animate/transition objects are stable values — avoids framer-motion
  // re-running its diff on every parent render
  const animateProps = useMemo(
    () => ({
      rotate: isMoving ? 360 : [0, 360],
      scale:  isMoving ? 1.1  : [0.9, 1.2, 0.9],
    }),
    [isMoving]
  );

  const transitionProps = useMemo(
    () => ({
      rotate: { duration: isMoving ? 1.5 : 5, repeat: Infinity, ease: "linear" as const },
      scale:  { duration: 2.5, repeat: Infinity, ease: "easeInOut" as const },
    }),
    [isMoving]
  );

  return (
    <motion.div
      className={`fixed top-0 left-0 pointer-events-none z-[9998] ${colorClass} drop-shadow-[0_0_6px_currentColor]`}
      animate={animateProps}
      transition={transitionProps}
      style={{
        x,
        y,
        translateX: isMoving ? `${(index + 1) * 14}px` : `${Math.cos(index) * 36}px`,
        translateY: isMoving ? `${(index + 1) * 14}px` : `${Math.sin(index) * 36}px`,
        willChange: "transform",
      }}
    >
      <Icon size={14} />
    </motion.div>
  );
});

// ─── CustomCursor ─────────────────────────────────────────────────────────────
// memo: this component is mounted once at the App root and never receives
// changing props, so memo guarantees zero wasted re-renders from parent updates.
export const CustomCursor = memo(function CustomCursor() {
  const [isTouchDevice] = useState(() =>
    typeof window !== "undefined" &&
    (window.matchMedia("(pointer: coarse)").matches || !window.matchMedia("(pointer: fine)").matches)
  );

  const [isMoving,   setIsMoving]   = useState(false);
  const [isHovering, setIsHovering] = useState(false);

  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);

  // rAF-based debounce: replaces setTimeout(() => setIsMoving(false), 120).
  // Using rAF keeps the "idle" check inside the browser's rendering pipeline
  // so it never fires in the middle of a frame and can't cause a mid-paint
  // style flush the way setTimeout can.
  const rafDebounceRef  = useRef<number>(0);
  const lastMoveTimeRef = useRef<number>(0);

  // useMemo: spring config is a constant — no reason to allocate a new object
  // on every render.
  const springConfig = useMemo(
    () => ({ damping: 28, stiffness: 800, restDelta: 0.001 }),
    []
  );
  const cursorXSpring = useSpring(cursorX, springConfig);
  const cursorYSpring = useSpring(cursorY, springConfig);

  // useMemo: icons array is constant — defined once, never re-created
  const icons = useMemo(() => [FaPython, FaReact, FaDatabase], []);

  useEffect(() => {
    if (isTouchDevice) return;

    const checkIdle = () => {
      if (Date.now() - lastMoveTimeRef.current >= 120) {
        setIsMoving(false);
        rafDebounceRef.current = 0;
      } else {
        rafDebounceRef.current = requestAnimationFrame(checkIdle);
      }
    };

    const moveCursor = (e: MouseEvent) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
      lastMoveTimeRef.current = Date.now();
      setIsMoving(true);
      // Start rAF debounce loop only when not already running
      if (!rafDebounceRef.current) {
        rafDebounceRef.current = requestAnimationFrame(checkIdle);
      }
    };

    const handleMouseOver = (e: MouseEvent) => {
      const el = e.target as HTMLElement;
      setIsHovering(
        el.tagName === "BUTTON" ||
        el.tagName === "A" ||
        !!el.closest("button") ||
        !!el.closest("a")
      );
    };

    window.addEventListener("mousemove",  moveCursor,      { passive: true });
    window.addEventListener("mouseover",  handleMouseOver, { passive: true });

    return () => {
      window.removeEventListener("mousemove",  moveCursor);
      window.removeEventListener("mouseover",  handleMouseOver);
      if (rafDebounceRef.current) cancelAnimationFrame(rafDebounceRef.current);
    };
  }, [isTouchDevice, cursorX, cursorY]);

  if (isTouchDevice) return null;

  return (
    <>
      <motion.div
        className="fixed top-0 left-0 w-8 h-8 pointer-events-none z-[9999] mix-blend-difference"
        style={{
          x: cursorXSpring,
          y: cursorYSpring,
          translateX: "-50%",
          translateY: "-50%",
          willChange: "transform",
        }}
      >
        <div
          className={`relative flex items-center justify-center w-full h-full transition-transform duration-200 ease-out ${isHovering ? "scale-150" : "scale-100"}`}
        >
          <div className="absolute w-2 h-2 bg-primary rounded-full animate-pulse" />
          <div className="absolute w-full h-full border border-primary/50 rounded-full animate-[spin_3s_linear_infinite]" />
          <div className="absolute w-[140%] h-[140%] border border-secondary/30 rounded-full animate-[spin_5s_linear_infinite_reverse]" />
        </div>
      </motion.div>

      {icons.map((Icon, index) => (
        <TrailingIcon
          key={index}
          Icon={Icon}
          index={index}
          mouseX={cursorX}
          mouseY={cursorY}
          isMoving={isMoving}
        />
      ))}
    </>
  );
});
