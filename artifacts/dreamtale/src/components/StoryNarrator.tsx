import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, Square, SkipBack, Volume2, VolumeX, Settings, Mic, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

/** Map from our language codes to BCP-47 lang prefixes for voice matching */
const LANG_CODE_TO_BCP47: Record<string, string[]> = {
  en: ["en"],
  hi: ["hi"],
  te: ["te"],
  ta: ["ta"],
  kn: ["kn"],
  ml: ["ml"],
  es: ["es"],
  fr: ["fr"],
  de: ["de"],
  ja: ["ja"],
  zh: ["zh"],
  ar: ["ar"],
};

const LANG_NAMES: Record<string, string> = {
  en: "English",
  hi: "Hindi",
  te: "Telugu",
  ta: "Tamil",
  kn: "Kannada",
  ml: "Malayalam",
  es: "Spanish",
  fr: "French",
  de: "German",
  ja: "Japanese",
  zh: "Chinese",
  ar: "Arabic",
};

interface StoryNarratorProps {
  text: string;
  /** BCP-47-style language code from the story, e.g. "en", "hi", "te" */
  language?: string | null;
  isNightMode: boolean;
  /** Called with the index of the sentence currently being spoken */
  onSentenceChange?: (index: number) => void;
}

type NarratorStatus = "idle" | "speaking" | "paused";

/**
 * StoryNarrator — full audiobook-style TTS using the browser's SpeechSynthesis API.
 * Supports play/pause/resume/stop, language-matched voice selection, speed/pitch/volume,
 * and per-sentence highlighting via chained utterances.
 */
export function StoryNarrator({ text, language = "en", isNightMode, onSentenceChange }: StoryNarratorProps) {
  const langCode = language ?? "en";
  const bcp47Prefixes = LANG_CODE_TO_BCP47[langCode] ?? ["en"];

  const [status, setStatus] = useState<NarratorStatus>("idle");
  const [allVoices, setAllVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>("");
  const [rate, setRate] = useState(0.9);
  const [pitch, setPitch] = useState(1.0);
  const [volume, setVolume] = useState(1.0);
  const [isMuted, setIsMuted] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [noVoiceWarning, setNoVoiceWarning] = useState(false);

  const sentences = useRef<string[]>([]);

  // Build sentence list whenever text changes
  useEffect(() => {
    sentences.current = text
      .replace(/\n\n/g, " ")
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
  }, [text]);

  // Load voices and auto-select best match for the story language
  useEffect(() => {
    function loadVoices() {
      const available = window.speechSynthesis.getVoices();
      if (available.length === 0) return;
      setAllVoices(available);

      // Find voices that match the story's language
      const matched = available.filter((v) =>
        bcp47Prefixes.some((prefix) => v.lang.toLowerCase().startsWith(prefix))
      );

      if (matched.length > 0) {
        setNoVoiceWarning(false);
        // Prefer a local (non-remote) voice first for reliability
        const local = matched.find((v) => v.localService);
        setSelectedVoiceURI((prev) => {
          // Only auto-select if the current selection isn't already a match
          const alreadyMatched = matched.some((v) => v.voiceURI === prev);
          return alreadyMatched ? prev : (local ?? matched[0]).voiceURI;
        });
      } else {
        // No voice for this language — fall back to English and show a warning
        setNoVoiceWarning(true);
        const english = available.find((v) => v.lang.startsWith("en"));
        if (english) setSelectedVoiceURI(english.voiceURI);
      }
    }

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => { window.speechSynthesis.onvoiceschanged = null; };
  }, [langCode]); // re-run whenever story language changes

  // Cancel speech on unmount
  useEffect(() => () => { window.speechSynthesis.cancel(); }, []);

  // Stop narration helper
  const stopNarration = useCallback(() => {
    window.speechSynthesis.cancel();
    setStatus("idle");
    onSentenceChange?.(-1);
  }, [onSentenceChange]);

  /**
   * Chain utterances sentence-by-sentence for reliable per-sentence highlight tracking.
   * A single long utterance only fires unreliable boundary events cross-browser.
   */
  const speakFrom = useCallback(
    (startIdx: number) => {
      if (startIdx >= sentences.current.length) {
        setStatus("idle");
        onSentenceChange?.(-1);
        return;
      }

      const utterance = new SpeechSynthesisUtterance(sentences.current[startIdx]);
      const voice = allVoices.find((v) => v.voiceURI === selectedVoiceURI);
      if (voice) utterance.voice = voice;
      utterance.rate = rate;
      utterance.pitch = pitch;
      utterance.volume = isMuted ? 0 : volume;

      utterance.onstart = () => onSentenceChange?.(startIdx);
      utterance.onend = () => speakFrom(startIdx + 1);
      utterance.onerror = (e) => { if (e.error !== "interrupted") setStatus("idle"); };

      window.speechSynthesis.speak(utterance);
    },
    [allVoices, selectedVoiceURI, rate, pitch, volume, isMuted, onSentenceChange]
  );

  const handlePlay = useCallback(() => {
    window.speechSynthesis.cancel();
    setStatus("speaking");
    speakFrom(0);
  }, [speakFrom]);

  const handlePause = useCallback(() => { window.speechSynthesis.pause(); setStatus("paused"); }, []);
  const handleResume = useCallback(() => { window.speechSynthesis.resume(); setStatus("speaking"); }, []);
  const handleStop = useCallback(() => stopNarration(), [stopNarration]);
  const handleRestart = useCallback(() => {
    stopNarration();
    setTimeout(() => { setStatus("speaking"); speakFrom(0); }, 80);
  }, [stopNarration, speakFrom]);

  // Voices for the current language (shown first) and all others
  const langVoices = allVoices.filter((v) =>
    bcp47Prefixes.some((prefix) => v.lang.toLowerCase().startsWith(prefix))
  );
  const otherVoices = allVoices.filter((v) => !langVoices.includes(v));

  const statusLabel =
    status === "speaking" ? "Speaking..." :
    status === "paused" ? "Paused" :
    "Ready";
  const statusColor =
    status === "speaking" ? "text-green-400" :
    status === "paused" ? "text-yellow-400" :
    "text-muted-foreground";

  const selectedVoiceName = allVoices.find((v) => v.voiceURI === selectedVoiceURI)?.name ?? "—";
  const langDisplayName = LANG_NAMES[langCode] ?? langCode;

  return (
    <div className={cn(
      "rounded-2xl border p-4 transition-colors duration-300 backdrop-blur-md",
      isNightMode ? "bg-slate-900/80 border-white/10" : "bg-white/80 border-black/10"
    )}>
      {/* Header row */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Mic className="w-4 h-4 text-primary" />
          <span className="text-xs font-semibold uppercase tracking-widest text-primary">Narrator</span>
          <span className={cn(
            "text-xs px-1.5 py-0.5 rounded-full font-medium",
            isNightMode ? "bg-white/10 text-white/60" : "bg-black/5 text-black/50"
          )}>
            {langDisplayName}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {status === "speaking" && (
            <span className="flex items-end gap-0.5 h-4">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="block w-0.5 bg-green-400 rounded-full"
                  animate={{ height: ["4px", "14px", "4px"] }}
                  transition={{ repeat: Infinity, duration: 0.7, delay: i * 0.15 }}
                />
              ))}
            </span>
          )}
          <span className={cn("text-xs font-medium", statusColor)}>{statusLabel}</span>
        </div>
      </div>

      {/* No-voice fallback warning */}
      {noVoiceWarning && (
        <div className={cn(
          "flex items-center gap-2 text-xs mb-3 px-3 py-2 rounded-lg",
          isNightMode ? "bg-amber-500/20 text-amber-300" : "bg-amber-50 text-amber-700 border border-amber-200"
        )}>
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>
            No {langDisplayName} voice found on this device — narrating in English. Install a {langDisplayName} voice in your device settings for the best experience.
          </span>
        </div>
      )}

      {/* Current voice display */}
      {!noVoiceWarning && selectedVoiceName !== "—" && (
        <div className={cn(
          "text-xs mb-3 truncate",
          isNightMode ? "text-white/40" : "text-black/40"
        )}>
          Voice: {selectedVoiceName}
        </div>
      )}

      {/* Main playback controls */}
      <div className="flex items-center gap-2 mb-3">
        <Button size="icon" variant="ghost" onClick={handleRestart} className="rounded-full w-8 h-8" title="Restart from beginning">
          <SkipBack className="w-3.5 h-3.5" />
        </Button>

        {status === "idle" && (
          <Button
            size="icon" onClick={handlePlay}
            className="rounded-full w-11 h-11 bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/30"
            title="Play"
          >
            <Play className="w-5 h-5 ml-0.5" />
          </Button>
        )}
        {status === "speaking" && (
          <Button
            size="icon" onClick={handlePause}
            className="rounded-full w-11 h-11 bg-yellow-500 hover:bg-yellow-500/90 text-white shadow-lg shadow-yellow-500/30"
            title="Pause"
          >
            <Pause className="w-5 h-5" />
          </Button>
        )}
        {status === "paused" && (
          <Button
            size="icon" onClick={handleResume}
            className="rounded-full w-11 h-11 bg-green-500 hover:bg-green-500/90 text-white shadow-lg shadow-green-500/30"
            title="Resume"
          >
            <Play className="w-5 h-5 ml-0.5" />
          </Button>
        )}

        <Button
          size="icon" variant="ghost" onClick={handleStop} disabled={status === "idle"}
          className="rounded-full w-8 h-8 disabled:opacity-30" title="Stop"
        >
          <Square className="w-3.5 h-3.5 fill-current" />
        </Button>

        <div className="flex-1" />

        <Button
          size="icon" variant="ghost" onClick={() => setIsMuted((m) => !m)}
          className="rounded-full w-8 h-8" title={isMuted ? "Unmute" : "Mute"}
        >
          {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </Button>
        <Button
          size="icon" variant="ghost" onClick={() => setShowSettings((s) => !s)}
          className={cn("rounded-full w-8 h-8", showSettings && "bg-primary/20 text-primary")}
          title="Voice settings"
        >
          <Settings className="w-4 h-4" />
        </Button>
      </div>

      {/* Speed — always visible */}
      <div className="flex items-center gap-3 text-xs">
        <span className={cn("w-10 shrink-0", isNightMode ? "text-white/50" : "text-black/50")}>Speed</span>
        <Slider value={[rate]} min={0.5} max={1.8} step={0.1} onValueChange={([v]) => setRate(v)} className="flex-1" />
        <span className={cn("w-8 text-right tabular-nums", isNightMode ? "text-white/50" : "text-black/50")}>{rate.toFixed(1)}x</span>
      </div>

      {/* Expanded settings */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="pt-3 mt-3 border-t border-black/5 dark:border-white/5 space-y-3">
              {/* Voice selector — language voices first */}
              <div className="space-y-1.5">
                <span className="text-xs font-medium text-muted-foreground">Voice</span>
                <Select value={selectedVoiceURI} onValueChange={setSelectedVoiceURI}>
                  <SelectTrigger className="h-8 text-xs bg-transparent"><SelectValue placeholder="Select a voice" /></SelectTrigger>
                  <SelectContent className="max-h-56">
                    {langVoices.length > 0 && (
                      <>
                        <div className="px-2 py-1 text-xs font-semibold text-muted-foreground">{langDisplayName} voices</div>
                        {langVoices.map((v) => (
                          <SelectItem key={v.voiceURI} value={v.voiceURI} className="text-xs">
                            {v.name} ({v.lang}) {v.localService ? "●" : "○"}
                          </SelectItem>
                        ))}
                      </>
                    )}
                    {otherVoices.length > 0 && (
                      <>
                        <div className="px-2 py-1 text-xs font-semibold text-muted-foreground">Other voices</div>
                        {otherVoices.map((v) => (
                          <SelectItem key={v.voiceURI} value={v.voiceURI} className="text-xs">
                            {v.name} ({v.lang})
                          </SelectItem>
                        ))}
                      </>
                    )}
                    {allVoices.length === 0 && (
                      <div className="px-2 py-2 text-xs text-muted-foreground">No voices available</div>
                    )}
                  </SelectContent>
                </Select>
              </div>

              {/* Pitch */}
              <div className="flex items-center gap-3 text-xs">
                <span className={cn("w-10 shrink-0", isNightMode ? "text-white/50" : "text-black/50")}>Pitch</span>
                <Slider value={[pitch]} min={0.5} max={2.0} step={0.1} onValueChange={([v]) => setPitch(v)} className="flex-1" />
                <span className={cn("w-8 text-right tabular-nums", isNightMode ? "text-white/50" : "text-black/50")}>{pitch.toFixed(1)}</span>
              </div>

              {/* Volume */}
              <div className="flex items-center gap-3 text-xs">
                <span className={cn("w-10 shrink-0", isNightMode ? "text-white/50" : "text-black/50")}>Volume</span>
                <Slider value={[volume]} min={0} max={1} step={0.05} onValueChange={([v]) => setVolume(v)} className="flex-1" />
                <span className={cn("w-8 text-right tabular-nums", isNightMode ? "text-white/50" : "text-black/50")}>{Math.round(volume * 100)}%</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
