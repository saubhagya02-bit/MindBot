import { useState, useRef, useEffect } from "react";
import {
  Send,
  LogIn,
  UserPlus,
  Paperclip,
  Mic,
  Square,
  MicOff,
  Loader2,
  X,
} from "lucide-react";
import { useChat } from "../context/ChatContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import AttachmentChip from "./AttachmentChip.jsx";
import {
  useSpeechRecognition,
  joinText,
} from "../hooks/useSpeechRecognition.js";

const DEFAULT_FILE_PROMPT = "Please summarize the attached file(s).";

const VOICE_LANGUAGES = [
  { code: "en-US", label: "English (US)" },
  { code: "en-GB", label: "English (UK)" },
  { code: "en-IN", label: "English (India)" },
  { code: "si-LK", label: "සිංහල (Sinhala)" },
  { code: "ta-LK", label: "தமிழ் (Tamil)" },
  { code: "hi-IN", label: "हिन्दी (Hindi)" },
  { code: "es-ES", label: "Español" },
  { code: "fr-FR", label: "Français" },
  { code: "de-DE", label: "Deutsch" },
  { code: "ar-SA", label: "العربية" },
  { code: "zh-CN", label: "中文 (普通话)" },
  { code: "ja-JP", label: "日本語" },
];
const VOICE_LANG_KEY = "mindbot_voice_lang";

// Saved choice, else the browser's language, else US English
function initialVoiceLang() {
  try {
    const saved = localStorage.getItem(VOICE_LANG_KEY);
    if (saved && VOICE_LANGUAGES.some((l) => l.code === saved)) return saved;
  } catch {
    /* storage unavailable */
  }
  const browser = (navigator.language || "").toLowerCase();
  const match =
    VOICE_LANGUAGES.find((l) => l.code.toLowerCase() === browser) ||
    VOICE_LANGUAGES.find((l) => l.code.split("-")[0] === browser.split("-")[0]);
  return match?.code || "en-US";
}

export default function ChatInput({ attachments }) {
  const { sendMessage, isStreaming } = useChat();
  const { user, guestCanChat, openAuthPrompt } = useAuth();
  const [text, setText] = useState("");
  const [voiceLang, setVoiceLang] = useState(initialVoiceLang);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  const {
    items,
    addFiles,
    remove,
    clear,
    restore,
    readyItems,
    isUploading,
    isFull,
  } = attachments;

  // Spoken phrases are appended to the message box as they're finished
  const voice = useSpeechRecognition({
    lang: voiceLang,
    onFinal: (phrase) => setText((prev) => joinText(prev, phrase)),
  });

  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 200) + "px";
  }, [text]);

  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  // Never listen while a reply is being generated
  useEffect(() => {
    if (isStreaming) voice.abort();
  }, [isStreaming, voice]);

  const isOverLimit = text.length > 4000;
  const canSend =
    !isStreaming &&
    !isUploading &&
    !isOverLimit &&
    (text.trim().length > 0 ||
      voice.interim.length > 0 ||
      readyItems.length > 0);

  const handleAttachClick = () => {
    // File uploads need an account
    if (!user) return openAuthPrompt("login");
    fileInputRef.current?.click();
  };

  const handleFilesPicked = (e) => {
    addFiles(e.target.files);
    e.target.value = ""; // allow picking the same file again
  };

  const handleMicClick = () => {
    if (voice.isListening) {
      voice.stop();
    } else {
      voice.start();
      textareaRef.current?.focus();
    }
  };

  const handleVoiceLang = (e) => {
    const code = e.target.value;
    setVoiceLang(code);
    try {
      localStorage.setItem(VOICE_LANG_KEY, code);
    } catch {
      /* storage unavailable */
    }
  };

  const handleSend = async () => {
    if (!canSend) return;

    // Include words still being recognised, then stop the microphone
    const trimmed = joinText(text, voice.interim).trim();
    voice.abort();

    const snapshot = items;
    const documents = readyItems.map((i) => ({
      documentId: i.documentId,
      filename: i.name,
    }));

    setText("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
    clear();

    // sendMessage handles the guest limit and resolves to null on failure
    const result = await sendMessage(trimmed || DEFAULT_FILE_PROMPT, {
      attachments: documents,
    });

    if (!result) {
      setText((current) => current || trimmed);
      restore(snapshot);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const guestLocked = !user && !guestCanChat;

  if (guestLocked) {
    return (
      <div className="max-w-3xl mx-auto w-full flex flex-col items-center gap-3 py-4">
        <p
          className="text-sm text-center"
          style={{ color: "var(--text-muted)" }}
        >
          You've used your free message. Sign in or create an account to keep
          chatting.
        </p>
        <div className="flex items-center gap-2">
          <button
            onClick={() => openAuthPrompt("login")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all active:scale-95 border"
            style={{
              color: "var(--text)",
              borderColor: "var(--border2)",
              background: "var(--bg-800)",
            }}
          >
            <LogIn size={15} />
            Sign in
          </button>
          <button
            onClick={() => openAuthPrompt("register")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-white transition-all active:scale-95"
            style={{ background: "var(--accent,#4f8ef7)" }}
          >
            <UserPlus size={15} />
            Create free account
          </button>
        </div>
      </div>
    );
  }

  const micTitle = !voice.isSupported
    ? "Voice input isn't supported in this browser. Try Chrome, Edge or Safari."
    : voice.isListening
      ? "Stop listening"
      : "Speak your question";

  return (
    <div className="max-w-3xl mx-auto w-full">
      <div
        className="rounded-2xl border transition-all duration-150"
        style={{
          background: "var(--bg-800)",
          borderColor: voice.isListening
            ? "rgba(239,68,68,0.55)"
            : isOverLimit
              ? "#ef4444"
              : "var(--border2)",
        }}
      >
        {items.length > 0 && (
          <div className="flex flex-wrap gap-2 px-4 pt-3">
            {items.map((item) => (
              <AttachmentChip
                key={item.localId}
                name={item.name}
                status={item.status}
                error={item.error}
                size={item.size}
                progress={item.progress}
                onRemove={() => remove(item.localId)}
              />
            ))}
          </div>
        )}

        {/* Voice status: live transcript while listening, or what went wrong */}
        {(voice.isListening || voice.isStarting || voice.error) && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-start gap-2 px-4 pt-3 text-[12px] leading-snug"
          >
            {voice.isStarting ? (
              <>
                <Loader2
                  size={13}
                  className="mt-0.5 flex-shrink-0 animate-spin"
                  style={{ color: "var(--text-muted)" }}
                />
                <span style={{ color: "var(--text-muted)" }}>
                  Waiting for microphone permission… choose Allow in your
                  browser.
                </span>
              </>
            ) : voice.isListening ? (
              <>
                <span className="relative flex h-2.5 w-2.5 mt-1 flex-shrink-0">
                  <span
                    className="absolute inline-flex h-full w-full rounded-full animate-ping"
                    style={{ background: "rgba(239,68,68,0.6)" }}
                  />
                  <span
                    className="relative inline-flex h-2.5 w-2.5 rounded-full"
                    style={{ background: "#ef4444" }}
                  />
                </span>
                <span
                  className="min-w-0 break-words"
                  style={{ color: "var(--text-muted)" }}
                >
                  {voice.interim ? (
                    <em style={{ color: "var(--text)" }}>
                      {voice.interim.slice(-160)}
                    </em>
                  ) : (
                    "Listening… speak now"
                  )}
                </span>
              </>
            ) : (
              <>
                <MicOff
                  size={13}
                  className="mt-0.5 flex-shrink-0"
                  style={{ color: "#f87171" }}
                />
                <span className="flex-1 min-w-0" style={{ color: "#f87171" }}>
                  {voice.error}
                </span>
                <button
                  type="button"
                  onClick={voice.clearError}
                  aria-label="Dismiss"
                  className="flex-shrink-0 hover:opacity-70"
                  style={{ color: "var(--text-muted)" }}
                >
                  <X size={13} />
                </button>
              </>
            )}
          </div>
        )}

        <div className="flex items-end gap-2 px-3 py-3">
          <button
            type="button"
            onClick={handleAttachClick}
            disabled={isStreaming || (user && isFull)}
            title={
              !user
                ? "Sign in to attach files"
                : isFull
                  ? "Maximum 5 files"
                  : "Attach PDF, DOCX or TXT"
            }
            aria-label="Attach files"
            className="flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center transition-all hover:opacity-80 disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ color: "var(--text-muted)" }}
          >
            <Paperclip size={17} />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf,.docx,.txt"
            onChange={handleFilesPicked}
            className="hidden"
          />

          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              voice.isListening
                ? "Listening…"
                : !user
                  ? "Try MindBot for free… (1 message)"
                  : readyItems.length > 0
                    ? "Ask something about your file…"
                    : "Message MindBot…"
            }
            disabled={isStreaming}
            rows={1}
            className="flex-1 bg-transparent text-sm resize-none outline-none leading-relaxed disabled:opacity-50 min-h-[22px] max-h-[200px] py-1.5"
            style={{
              color: "var(--text)",
              caretColor: "var(--accent,#4f8ef7)",
            }}
          />

          <button
            type="button"
            onClick={handleMicClick}
            disabled={!voice.isSupported || isStreaming}
            title={micTitle}
            aria-label={micTitle}
            aria-pressed={voice.isListening}
            className="relative flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center transition-all hover:opacity-80 disabled:opacity-40 disabled:cursor-not-allowed"
            style={{
              background: voice.isListening
                ? "rgba(239,68,68,0.15)"
                : "transparent",
              color: voice.isListening ? "#ef4444" : "var(--text-muted)",
            }}
          >
            {voice.isListening && (
              <span
                className="absolute inset-0 rounded-xl animate-ping"
                style={{ background: "rgba(239,68,68,0.25)" }}
              />
            )}
            {voice.isListening ? (
              <Square size={13} fill="currentColor" className="relative" />
            ) : (
              <Mic size={17} className="relative" />
            )}
          </button>

          <button
            onClick={handleSend}
            disabled={!canSend}
            aria-label="Send message"
            className="flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center transition-all duration-150 active:scale-95"
            style={{
              background: canSend ? "var(--accent,#4f8ef7)" : "var(--bg-700)",
              color: canSend ? "#fff" : "var(--text-muted)",
              cursor: canSend ? "pointer" : "not-allowed",
            }}
          >
            <Send size={14} />
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 mt-2 px-1">
        <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
          {!user ? (
            <span>
              ⚡ 1 free message ·{" "}
              <button
                onClick={() => openAuthPrompt("login")}
                className="underline hover:opacity-80"
              >
                Sign in
              </button>{" "}
              or{" "}
              <button
                onClick={() => openAuthPrompt("register")}
                className="underline hover:opacity-80"
              >
                sign up for unlimited
              </button>
            </span>
          ) : isUploading ? (
            <span>Uploading files…</span>
          ) : (
            <>
              <kbd
                className="px-1 py-0.5 rounded text-[10px] border"
                style={{
                  background: "var(--bg-700)",
                  borderColor: "var(--border2)",
                }}
              >
                Enter
              </kbd>{" "}
              to send ·{" "}
              <kbd
                className="px-1 py-0.5 rounded text-[10px] border"
                style={{
                  background: "var(--bg-700)",
                  borderColor: "var(--border2)",
                }}
              >
                Shift+Enter
              </kbd>{" "}
              new line
            </>
          )}
        </span>

        <div className="flex items-center gap-3 flex-shrink-0">
          {voice.isSupported && (
            <label
              className="flex items-center gap-1 text-[11px]"
              style={{ color: "var(--text-muted)" }}
              title="Language you'll speak in"
            >
              <Mic size={11} />
              <select
                value={voiceLang}
                onChange={handleVoiceLang}
                disabled={voice.isListening}
                aria-label="Voice input language"
                className="bg-transparent outline-none cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 max-w-[130px]"
                style={{ color: "var(--text-muted)" }}
              >
                {VOICE_LANGUAGES.map((l) => (
                  <option
                    key={l.code}
                    value={l.code}
                    style={{
                      background: "var(--bg-800)",
                      color: "var(--text)",
                    }}
                  >
                    {l.label}
                  </option>
                ))}
              </select>
            </label>
          )}

          {text.length > 100 && (
            <span
              className="text-[11px]"
              style={{ color: isOverLimit ? "#ef4444" : "var(--text-muted)" }}
            >
              {text.length}/4000
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
