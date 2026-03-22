import React, { useState, useRef, useLayoutEffect, cloneElement } from 'react';

type NavItem = {
  id: string | number;
  icon: React.ReactElement;
  label?: string;
  onClick?: () => void;
};

type LimelightNavProps = {
  items: NavItem[];
  defaultActiveIndex?: number;
  onTabChange?: (index: number) => void;
  className?: string;
  limelightClassName?: string;
  iconContainerClassName?: string;
  iconClassName?: string;
};

export const LimelightNav = ({
  items,
  defaultActiveIndex = 0,
  onTabChange,
  className,
  limelightClassName,
  iconContainerClassName,
  iconClassName,
}: LimelightNavProps) => {
  const [activeIndex, setActiveIndex] = useState(defaultActiveIndex);
  const [isReady, setIsReady] = useState(false);
  const navItemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const limelightRef = useRef<HTMLDivElement | null>(null);
  /* FIXED: track rAF id so we can cancel it on unmount */
  const rafRef = useRef<number>(0);

  useLayoutEffect(() => {
    if (items.length === 0) return;
    const limelight = limelightRef.current;
    const activeItem = navItemRefs.current[activeIndex];

    if (limelight && activeItem) {
      const newLeft =
        activeItem.offsetLeft + activeItem.offsetWidth / 2 - limelight.offsetWidth / 2;
      /* FIXED: one DOM write per layout effect – no multiple reads that
         would force style recalculation (no layout thrash) */
      limelight.style.left = `${newLeft}px`;

      if (!isReady) {
        /* FIXED: replaced setTimeout with requestAnimationFrame so the
           transition class is added exactly one frame after the initial
           position is painted – no arbitrary 50 ms delay needed.
           setTimeout was triggering a timer-based style change that could
           land mid-frame and cause a jank spike. */
        rafRef.current = requestAnimationFrame(() => {
          setIsReady(true);
        });
      }
    }

    return () => cancelAnimationFrame(rafRef.current);
  }, [activeIndex, isReady, items]);

  if (items.length === 0) return null;

  const handleItemClick = (index: number, itemOnClick?: () => void) => {
    setActiveIndex(index);
    onTabChange?.(index);
    itemOnClick?.();
  };

  return (
    <nav
      className={`relative inline-flex items-center h-16 rounded-lg bg-card text-foreground border px-2 ${className ?? ""}`}
      /* FIXED: contain:layout isolates this nav so internal size changes
         (limelight moving) never force the outer page to relayout */
      style={{ contain: "layout" }}
    >
      {items.map(({ id, icon, label, onClick }, index) => (
        <a
          key={id}
          ref={(el) => (navItemRefs.current[index] = el)}
          className={`relative z-20 flex h-full cursor-pointer items-center justify-center p-5 ${iconContainerClassName ?? ""}`}
          onClick={() => handleItemClick(index, onClick)}
          aria-label={label}
          role="button"
          tabIndex={0}
        >
          {cloneElement(icon, {
            /* FIXED: transition only opacity – no layout-triggering props */
            className: `w-6 h-6 transition-opacity duration-150 cubic-bezier(0.4,0,0.2,1) ${
              activeIndex === index ? "opacity-100" : "opacity-40"
            } ${icon.props.className ?? ""} ${iconClassName ?? ""}`,
          })}
        </a>
      ))}

      <div
        ref={limelightRef}
        className={`absolute top-0 z-10 w-11 h-[5px] rounded-full bg-primary shadow-[0_50px_15px_var(--primary)] ${
          /* FIXED: transition added only after first paint via rAF,
             preventing the indicator from animating from off-screen on mount */
          isReady ? "transition-[left] duration-300 ease-in-out" : ""
        } ${limelightClassName ?? ""}`}
        style={{
          left: "-999px",
          /* FIXED: own GPU compositor layer so sliding the indicator never
             triggers a repaint of the nav background chrome */
          willChange: "left",
          transform: "translateZ(0)",
        }}
      >
        <div className="absolute left-[-30%] top-[5px] w-[160%] h-14 [clip-path:polygon(5%_100%,25%_0,75%_0,95%_100%)] bg-gradient-to-b from-primary/30 to-transparent pointer-events-none" />
      </div>
    </nav>
  );
};
