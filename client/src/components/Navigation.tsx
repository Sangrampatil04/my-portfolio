import { memo, useMemo, useCallback } from "react";
import { useLocation } from "wouter";
import { LimelightNav } from "@/components/ui/limelight-nav";
import { Home, User, Briefcase, Cpu, Map, FileText, Mail } from "lucide-react";

// memo: Navigation is mounted once at the App root. Without memo it would
// re-render on every route change triggered by its sibling Router — even
// though its own output never changes until the user clicks a tab.
export const Navigation = memo(function Navigation() {
  const [location, setLocation] = useLocation();

  // useMemo: icon JSX elements and click handlers are stable references.
  // Without this, every render of Navigation creates 7 new onClick closures
  // and 7 new icon elements, causing LimelightNav to see "new" items each
  // time and flush its internal position calculations.
  const navItems = useMemo(
    () => [
      { id: "/",             icon: <Home />,      label: "Home",         onClick: () => setLocation("/") },
      { id: "/about",        icon: <User />,      label: "About",        onClick: () => setLocation("/about") },
      { id: "/projects",     icon: <Briefcase />, label: "Projects",     onClick: () => setLocation("/projects") },
      { id: "/skills",       icon: <Cpu />,       label: "Skills",       onClick: () => setLocation("/skills") },
      { id: "/journey",      icon: <Map />,       label: "Journey",      onClick: () => setLocation("/journey") },
      { id: "/certificates", icon: <FileText />,  label: "Certificates", onClick: () => setLocation("/certificates") },
      { id: "/contact",      icon: <Mail />,      label: "Contact",      onClick: () => setLocation("/contact") },
    ],
    // setLocation is stable from wouter, but listing it makes the linter happy
    [setLocation]
  );

  // useCallback: passed as a prop to LimelightNav — a stable reference
  // prevents LimelightNav from re-running its layoutEffect on every render.
  const handleTabChange = useCallback(
    (index: number) => setLocation(navItems[index].id as string),
    [navItems, setLocation]
  );

  const activeIndex = navItems.findIndex((item) => item.id === location);

  return (
    <nav
      className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50"
      style={{
        transform: "translateX(-50%) translateZ(0)",
        willChange: "transform",
        contain: "layout",
      }}
    >
      <LimelightNav
        items={navItems}
        defaultActiveIndex={activeIndex !== -1 ? activeIndex : 0}
        onTabChange={handleTabChange}
        className="bg-black/80 border-primary/20 backdrop-blur-md shadow-[0_0_20px_rgba(0,255,0,0.1)]"
      />
    </nav>
  );
});
