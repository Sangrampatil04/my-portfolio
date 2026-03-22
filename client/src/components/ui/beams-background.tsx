import { memo, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface AnimatedGradientBackgroundProps {
  className?: string;
  children?: React.ReactNode;
  intensity?: "subtle" | "medium" | "strong";
}

interface Beam {
  x: number;
  y: number;
  width: number;
  length: number;
  angle: number;
  speed: number;
  opacity: number;
  hue: number;
  pulse: number;
  pulseSpeed: number;
}

function createBeam(width: number, height: number): Beam {
  const angle = -35 + Math.random() * 10;
  return {
    x: Math.random() * width * 1.5 - width * 0.25,
    y: Math.random() * height * 1.5 - height * 0.25,
    width: 30 + Math.random() * 60,
    length: height * 2.5,
    angle,
    speed: 0.6 + Math.random() * 1.2,
    opacity: 0.12 + Math.random() * 0.16,
    hue: 190 + Math.random() * 70,
    pulse: Math.random() * Math.PI * 2,
    pulseSpeed: 0.02 + Math.random() * 0.03,
  };
}

// memo: BeamsBackground is rendered on every page. Without memo, navigating
// between pages tears down and recreates the canvas + rAF loop even though
// the background is identical — an expensive WebGL-equivalent operation.
export const BeamsBackground = memo(function BeamsBackground({
  className,
  children,
  intensity = "strong",
}: AnimatedGradientBackgroundProps) {
  const canvasRef        = useRef<HTMLCanvasElement>(null);
  const beamsRef         = useRef<Beam[]>([]);
  const animationFrameRef = useRef<number>(0);
  const isVisibleRef     = useRef<boolean>(true);
  const MINIMUM_BEAMS    = 20;

  const opacityMap = { subtle: 0.7, medium: 0.85, strong: 1 };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { willReadFrequently: false });
    if (!ctx) return;

    // rAF-based resize debounce: replaces setTimeout.
    // We record the timestamp of the last resize event and only commit the
    // expensive canvas-resize + beam-reset after 100 ms of silence —
    // all checked inside a rAF callback so it never fires mid-frame.
    let resizeRaf   = 0;
    let lastResizeAt = 0;

    const commitResize = () => {
      if (Date.now() - lastResizeAt < 100) {
        resizeRaf = requestAnimationFrame(commitResize);
        return;
      }
      resizeRaf = 0;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width  = window.innerWidth  * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width  = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.scale(dpr, dpr);

      const totalBeams = MINIMUM_BEAMS * 1.5;
      beamsRef.current = Array.from({ length: totalBeams }, () =>
        createBeam(window.innerWidth, window.innerHeight)
      );
    };

    const updateCanvasSize = () => {
      lastResizeAt = Date.now();
      if (!resizeRaf) {
        resizeRaf = requestAnimationFrame(commitResize);
      }
    };

    updateCanvasSize();

    window.addEventListener("resize", updateCanvasSize, { passive: true });

    const handleVisibilityChange = () => {
      isVisibleRef.current = document.visibilityState === "visible";
      if (isVisibleRef.current) scheduleFrame();
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    function resetBeam(beam: Beam, index: number, totalBeams: number) {
      if (!canvas) return beam;
      const column  = index % 3;
      const spacing = window.innerWidth / 3;
      beam.y       = window.innerHeight + 100;
      beam.x       = column * spacing + spacing / 2 + (Math.random() - 0.5) * spacing * 0.5;
      beam.width   = 100 + Math.random() * 100;
      beam.speed   = 0.5 + Math.random() * 0.4;
      beam.hue     = 190 + (index * 70) / totalBeams;
      beam.opacity = 0.2 + Math.random() * 0.1;
      return beam;
    }

    function drawBeam(ctx: CanvasRenderingContext2D, beam: Beam) {
      ctx.save();
      ctx.translate(beam.x, beam.y);
      ctx.rotate((beam.angle * Math.PI) / 180);

      const pulsingOpacity =
        beam.opacity * (0.8 + Math.sin(beam.pulse) * 0.2) * opacityMap[intensity];

      const gradient = ctx.createLinearGradient(0, 0, 0, beam.length);
      gradient.addColorStop(0,   `hsla(${beam.hue}, 85%, 65%, 0)`);
      gradient.addColorStop(0.1, `hsla(${beam.hue}, 85%, 65%, ${pulsingOpacity * 0.5})`);
      gradient.addColorStop(0.4, `hsla(${beam.hue}, 85%, 65%, ${pulsingOpacity})`);
      gradient.addColorStop(0.6, `hsla(${beam.hue}, 85%, 65%, ${pulsingOpacity})`);
      gradient.addColorStop(0.9, `hsla(${beam.hue}, 85%, 65%, ${pulsingOpacity * 0.5})`);
      gradient.addColorStop(1,   `hsla(${beam.hue}, 85%, 65%, 0)`);

      ctx.fillStyle = gradient;
      ctx.fillRect(-beam.width / 2, 0, beam.width, beam.length);
      ctx.restore();
    }

    function animate() {
      if (!canvas || !ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const totalBeams = beamsRef.current.length;
      beamsRef.current.forEach((beam, index) => {
        beam.y     -= beam.speed;
        beam.pulse += beam.pulseSpeed;
        if (beam.y + beam.length < -100) resetBeam(beam, index, totalBeams);
        drawBeam(ctx, beam);
      });

      scheduleFrame();
    }

    function scheduleFrame() {
      if (isVisibleRef.current) {
        animationFrameRef.current = requestAnimationFrame(animate);
      }
    }

    scheduleFrame();

    return () => {
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      window.removeEventListener("resize", updateCanvasSize);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [intensity]);

  return (
    <div
      className={cn(
        "relative min-h-screen w-full overflow-hidden bg-neutral-950",
        className
      )}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0"
        style={{
          filter:     "blur(20px)",
          willChange: "transform",
          transform:  "translateZ(0)",
        }}
      />
      <div
        className="absolute inset-0 bg-neutral-950/5"
        style={{
          backdropFilter: "blur(50px)",
          animation: "beamsPulse 10s ease-in-out infinite",
        }}
      />
      <div className="relative z-10 w-full min-h-screen">
        {children}
      </div>
      <style>{`
        @keyframes beamsPulse {
          0%, 100% { opacity: 0.05; }
          50%       { opacity: 0.15; }
        }
      `}</style>
    </div>
  );
});
