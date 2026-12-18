import { useEffect, useState } from "react";

// "mobile"  < 768px      sidebar is a slide-in drawer
// "tablet"  768–1023px   sidebar is a slim icon rail by default
// "desktop" >= 1024px    sidebar is fully open by default
const TABLET = "(min-width: 768px)";
const DESKTOP = "(min-width: 1024px)";

function getMode() {
  if (typeof window === "undefined") return "desktop";
  if (window.matchMedia(DESKTOP).matches) return "desktop";
  if (window.matchMedia(TABLET).matches) return "tablet";
  return "mobile";
}

export function useBreakpoint() {
  const [mode, setMode] = useState(getMode);

  useEffect(() => {
    const queries = [window.matchMedia(TABLET), window.matchMedia(DESKTOP)];
    const update = () => setMode(getMode());
    queries.forEach((q) => q.addEventListener("change", update));
    update();
    return () =>
      queries.forEach((q) => q.removeEventListener("change", update));
  }, []);

  return mode;
}
