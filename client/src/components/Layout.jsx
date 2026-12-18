import { useEffect, useLayoutEffect } from "react";
import Sidebar from "./Sidebar.jsx";
import SidebarRail from "./SidebarRail.jsx";
import ChatArea from "./ChatArea.jsx";
import { useChat } from "../context/ChatContext.jsx";
import { useBreakpoint } from "../hooks/useBreakpoint.js";

export default function Layout() {
  const { sidebarOpen, setSidebarOpen, activeSessionId } = useChat();
  const mode = useBreakpoint();
  const isMobile = mode === "mobile";

  // Pick a sensible default whenever the screen size class changes:
  // open on desktop, icon rail on tablets, closed drawer on phones.
  // (Layout effect = runs before paint, so there's no flash on first load.)
  useLayoutEffect(() => {
    setSidebarOpen(mode === "desktop");
  }, [mode, setSidebarOpen]);

  // On phones, close the drawer after choosing or starting a chat
  useEffect(() => {
    if (isMobile) setSidebarOpen(false);
  }, [activeSessionId, isMobile, setSidebarOpen]);

  // Esc closes the drawer
  useEffect(() => {
    if (!isMobile || !sidebarOpen) return;
    const onKey = (e) => e.key === "Escape" && setSidebarOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isMobile, sidebarOpen, setSidebarOpen]);

  return (
    <div className="flex h-[100dvh] w-screen overflow-hidden bg-base-950">
      {isMobile ? (
        <>
          {/* Dimmed backdrop — tap to close */}
          <div
            aria-hidden="true"
            onClick={() => setSidebarOpen(false)}
            className={`fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${
              sidebarOpen ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
          />
          {/* Slide-in drawer */}
          <aside
            aria-label="Conversations"
            className={`fixed inset-y-0 left-0 z-50 w-64 transition-transform duration-300 ease-in-out ${
              sidebarOpen ? "translate-x-0" : "-translate-x-full"
            }`}
          >
            <Sidebar />
          </aside>
        </>
      ) : (
        // Desktop / tablet: full sidebar, or the slim icon rail when collapsed
        <aside
          className={`flex-shrink-0 h-full overflow-hidden transition-[width] duration-300 ease-in-out ${
            sidebarOpen ? "w-64" : "w-14"
          }`}
        >
          {sidebarOpen ? <Sidebar /> : <SidebarRail />}
        </aside>
      )}

      {/* Main chat */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <ChatArea />
      </div>
    </div>
  );
}
