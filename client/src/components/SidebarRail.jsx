import {
  SquarePen,
  Search,
  MessageSquare,
  PanelLeftOpen,
  LogIn,
} from "lucide-react";
import { useChat } from "../context/ChatContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import MindBotLogo from "./MindBotLogo.jsx";

// The collapsed sidebar: a slim column of icons. Every button
// has a tooltip, and the history / search buttons re-open the full sidebar.

function RailButton({ icon: Icon, label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className="w-10 h-10 rounded-xl flex items-center justify-center transition-colors text-[var(--text-muted)] hover:bg-[var(--bg-700)] hover:text-[var(--text)]"
    >
      <Icon size={19} />
    </button>
  );
}

export default function SidebarRail() {
  const { createSession, setSidebarOpen } = useChat();
  const { user, setShowAccountSettings, openAuthPrompt } = useAuth();

  const expand = () => setSidebarOpen(true);

  const openSearch = () => {
    expand();
    // Focus the search box once the sidebar has finished opening
    setTimeout(() => {
      document
        .querySelector('input[placeholder^="Search conversations"]')
        ?.focus();
    }, 320);
  };

  return (
    <nav
      aria-label="Sidebar"
      className="flex flex-col items-center h-full w-14 border-r py-3 gap-1"
      style={{ background: "var(--bg-900)", borderColor: "var(--border)" }}
    >
      {/* Logo — turns into an "open sidebar" button on hover */}
      <button
        type="button"
        onClick={expand}
        title="Open sidebar"
        aria-label="Open sidebar"
        className="group relative w-10 h-10 rounded-xl flex items-center justify-center mb-2 hover:bg-[var(--bg-700)] transition-colors"
      >
        <span className="transition-opacity duration-150 group-hover:opacity-0">
          <MindBotLogo variant="head" size={30} />
        </span>
        <PanelLeftOpen
          size={19}
          className="absolute opacity-0 transition-opacity duration-150 group-hover:opacity-100 text-[var(--text)]"
        />
      </button>

      <RailButton icon={SquarePen} label="New chat" onClick={createSession} />
      <RailButton icon={Search} label="Search chats" onClick={openSearch} />
      <RailButton icon={MessageSquare} label="Chat history" onClick={expand} />

      <div className="flex-1" />

      {/* Account */}
      {user ? (
        <button
          type="button"
          onClick={() => setShowAccountSettings(true)}
          title={`${user.name} — Account settings`}
          aria-label="Account settings"
          className="w-9 h-9 rounded-xl flex items-center justify-center text-[13px] font-bold text-white bg-gradient-to-br from-gem-400 to-accent-purple hover:scale-105 transition-transform"
        >
          {user.name?.charAt(0)?.toUpperCase()}
        </button>
      ) : (
        <RailButton
          icon={LogIn}
          label="Sign in"
          onClick={() => openAuthPrompt("login")}
        />
      )}
    </nav>
  );
}
