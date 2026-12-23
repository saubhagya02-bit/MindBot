import { useCallback, useEffect, useRef, useState } from "react";

// Voice input via the browser's built-in Web Speech API. Works in Chrome, Edge
// and Safari; Firefox doesn't support it, and Brave blocks the speech service.
// Audio is sent to the browser vendor's speech service, so it needs an internet
// connection and a secure origin (https:// or localhost).
//
// In development (Vite) every step is logged to the console as "[voice] ...",
// which makes it easy to see where a failure happens.

const DEBUG = Boolean(import.meta.env?.DEV);
const log = (...args) => DEBUG && console.info("[voice]", ...args);

const MIC_BLOCKED =
  "Microphone access is blocked. Click the lock icon in the address bar, allow the microphone, then try again.";

const ERROR_MESSAGES = {
  "not-allowed": MIC_BLOCKED,
  "service-not-allowed": MIC_BLOCKED,
  "audio-capture": "No microphone was found. Check that one is connected.",
  "no-speech": "I didn't catch anything. Tap the mic and try again.",
  network:
    "Voice input couldn't reach the speech service. It needs an internet connection, and browsers like Brave block it. Try Chrome or Edge.",
  "language-not-supported":
    "This language isn't supported for voice input in your browser. Pick another one.",
};

const MIC_BUSY =
  "Your microphone is being used by another app. Close it and try again.";
const NO_AUDIO =
  "The microphone didn't start. Check the browser's microphone permission and that no other app is using it.";

// Join a spoken phrase onto existing text with a single space between them
export function joinText(existing = "", addition = "") {
  const add = addition.trim();
  if (!add) return existing;
  if (!existing.trim()) return add;
  return /\s$/.test(existing) ? existing + add : `${existing} ${add}`;
}

// Split a SpeechRecognition result event into finished phrases and the
// still-changing "interim" text
export function collectTranscripts(event) {
  const finals = [];
  let interim = "";

  for (let i = event.resultIndex; i < event.results.length; i++) {
    const result = event.results[i];
    const text = result[0]?.transcript || "";
    if (result.isFinal) {
      if (text.trim()) finals.push(text.trim());
    } else {
      interim += text;
    }
  }

  return { finals, interim: interim.trim() };
}

// Ask for the microphone first. SpeechRecognition reports permission and
// hardware problems vaguely (or not at all), while getUserMedia says exactly
// what is wrong. Resolves to an error message, or null if the mic is fine.
async function checkMicrophone() {
  if (!navigator.mediaDevices?.getUserMedia) return null; // can't check — just try
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((track) => track.stop());
    return null;
  } catch (err) {
    log("microphone check failed:", err?.name);
    switch (err?.name) {
      case "NotAllowedError":
      case "SecurityError":
        return MIC_BLOCKED;
      case "NotFoundError":
      case "OverconstrainedError":
        return ERROR_MESSAGES["audio-capture"];
      case "NotReadableError":
      case "AbortError":
        return MIC_BUSY;
      default:
        return null;
    }
  }
}

export function useSpeechRecognition({ lang = "en-US", onFinal } = {}) {
  const [isStarting, setIsStarting] = useState(false); // waiting on mic permission
  const [isListening, setIsListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [error, setError] = useState("");
  const recognitionRef = useRef(null);
  const startingRef = useRef(false);
  const mountedRef = useRef(true);
  const userStoppedRef = useRef(false);

  // Keep the latest callback without recreating the recognizer
  const onFinalRef = useRef(onFinal);
  onFinalRef.current = onFinal;

  const Recognition =
    typeof window !== "undefined"
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;
  const isSupported = Boolean(Recognition);

  // Release the microphone if the component goes away mid-recording
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      recognitionRef.current?.abort();
    };
  }, []);

  const start = useCallback(async () => {
    if (!Recognition || recognitionRef.current || startingRef.current) return;

    setError("");
    setInterim("");

    if (window.isSecureContext === false) {
      setError(
        `Voice input only works on https:// pages or localhost. This page is on ${window.location.origin}.`,
      );
      return;
    }

    startingRef.current = true;
    setIsStarting(true);
    const micProblem = await checkMicrophone();
    startingRef.current = false;
    if (!mountedRef.current) return;
    setIsStarting(false);

    if (micProblem) {
      setError(micProblem);
      return;
    }
    if (recognitionRef.current) return;

    userStoppedRef.current = false;
    let audioStarted = false;
    let failed = false;

    const recognition = new Recognition();
    recognition.lang = lang;
    recognition.continuous = true; // keep listening across pauses
    recognition.interimResults = true; // show words while they're spoken

    recognition.onstart = () => log("recognition started, lang =", lang);
    recognition.onaudiostart = () => {
      audioStarted = true;
      log("microphone audio started");
    };
    recognition.onspeechstart = () => log("speech detected");

    recognition.onresult = (event) => {
      const { finals, interim: pending } = collectTranscripts(event);
      log("result", { finals, interim: pending });
      finals.forEach((phrase) => onFinalRef.current?.(phrase));
      setInterim(pending);
    };

    recognition.onerror = (event) => {
      log("error:", event.error);
      if (event.error === "aborted") return; // we cancelled it ourselves
      failed = true;
      setError(
        ERROR_MESSAGES[event.error] ||
          `Voice input failed (${event.error || "unknown error"}). Please try again.`,
      );
    };

    recognition.onend = () => {
      log("recognition ended");
      // Ignore the end of an older session if a new one already started
      if (recognitionRef.current !== recognition) return;
      recognitionRef.current = null;
      setIsListening(false);
      setInterim("");
      // Ended without ever hearing the microphone and without an error:
      // surface it instead of failing silently
      if (!audioStarted && !failed && !userStoppedRef.current) {
        setError(NO_AUDIO);
      }
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
      setIsListening(true);
    } catch (err) {
      log("start() threw:", err);
      recognitionRef.current = null;
      setIsListening(false);
      setError(NO_AUDIO);
    }
  }, [Recognition, lang]);

  // Stop listening but keep what was heard so far
  const stop = useCallback(() => {
    userStoppedRef.current = true;
    recognitionRef.current?.stop();
  }, []);
  // Stop listening and throw away anything not yet finished (used when sending)
  const abort = useCallback(() => {
    userStoppedRef.current = true;
    recognitionRef.current?.abort();
  }, []);
  const clearError = useCallback(() => setError(""), []);

  return {
    isSupported,
    isStarting,
    isListening,
    interim,
    error,
    start,
    stop,
    abort,
    clearError,
  };
}
