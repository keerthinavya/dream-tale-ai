import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, Square, SkipBack, Volume2, VolumeX, Settings, Mic } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface StoryNarratorProps {
  text: string;
  isNightMode: boolean;
  /** Called with the index of the sentence currently being spoken */
  onSentenceChange?: (index: number) => void;
}

type NarratorStatus = "idle" | "speaking" | "paused";

/**
 * StoryNarrator — full audiobook-style TTS using the browser's SpeechSynthesis API.
 * Supports play/pause/resume/stop, voice selection (male/female), speed, pitch, volume,
 * and fires a callback with the active sentence index so the reader can highlight it.
 */
export function StoryNarrator({ text, isNightMode, onSentenceChange }: StoryNarratorProps) {
  const [status, setStatus] = useState<NarratorStatus>("idle");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>("");
  const [rate, setRate] = useState(0.9);
  const [pitch, setPitch] = useState(1.0);
  const [volume, setVolume] = useState(1.0);
  const [showSettings, setShowSettings] = useState(false);
  const [currentSentenceIdx, setCurrentSentenceIdx] = useState(-1);
  const [isMuted, setIsMuted] = useState(false);

  // Split the story into sentences for word-by-word tracking
  const sentences = useRef<string[]>([]);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const sentenceQueueRef = useRef<number>(0);

  // Split text into sentences on mount / text change
  useEffect(() => {
    // Split on sentence boundaries while keeping the delimiter
    sentences.current = text
      .replace(/\n\n/g, " ")
      .split(/(?<=[.!?])\s+/)
      .map(s => s.trim())
      .filter(s => s.length > 0);
  }, [text]);

  // Load available voices
  useEffect(() => {
    function loadVoices() {
      const available = window.speechSynthesis.getVoices();
      if (available.length > 0) {
        setVoices(available);
        // Default: first English voice
        const english = available.find(v => v.lang.startsWith("en"));
        if (english) setSelectedVoiceURI(english.voiceURI);
      }
    }
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => { window.speechSynthesis.onvoiceschanged = null; };
  }, []);

  // Cancel all speech on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  const stopNarration = useCallback(() => {
    window.speechSynthesis.cancel();
    utteranceRef.current = null;
    sentenceQueueRef.current = 0;
    setStatus("idle");
    setCurrentSentenceIdx(-1);
    onSentenceChange?.(-1);
  }, [onSentenceChange]);

  /**
   * Speak sentences one by one, chaining them so each fires an onend callback.
   * This gives us per-sentence highlight tracking across all browsers.
   */
  const speakFrom = useCallback(
    (startIdx: number) => {
      if (startIdx >= sentences.current.length) {
        setStatus("idle");
        setCurrentSentenceIdx(-1);
        onSentenceChange?.(-1);
        return;
      }

      const sentence = sentences.current[startIdx];
      const utterance = new SpeechSynthesisUtterance(sentence);
      utteranceRef.current = utterance;
      sentenceQueueRef.current = startIdx;

      // Apply voice settings
      const voice = voices.find(v => v.voiceURI === selectedVoiceURI);
      if (voice) utterance.voice = voice;
      utterance.rate = rate;
      utterance.pitch = pitch;
      utterance.volume = isMuted ? 0 : volume;

      utterance.onstart = () => {
        setCurrentSentenceIdx(startIdx);
        onSentenceChange?.(startIdx);
      };

      utterance.onend = () => {
        // Chain to the next sentence
        speakFrom(startIdx + 1);
      };

      utterance.onerror = (e) => {
        if (e.error !== "interrupted") {
          setStatus("idle");
        }
      };

      window.speechSynthesis.speak(utterance);
    },
    [voices, selectedVoiceURI, rate, pitch, volume, isMuted, onSentenceChange]
  );

  const handlePlay = useCallback(() => {
    // Cancel any running speech first
    window.speechSynthesis.cancel();
    setStatus("speaking");
    speakFrom(0);
  }, [speakFrom]);

  const handlePause = useCallback(() => {
    window.speechSynthesis.pause();
    setStatus("paused");
  }, []);

  const handleResume = useCallback(() => {
    window.speechSynthesis.resume();
    setStatus("speaking");
  }, []);

  const handleStop = useCallback(() => {
    stopNarration();
  }, [stopNarration]);

  const handleRestart = useCallback(() => {
    stopNarration();
    setTimeout(() => {
      setStatus("speaking");
      speakFrom(0);
    }, 100);
  }, [stopNarration, speakFrom]);

  // Filtered voice lists for UI
  const femaleVoices = voices.filter(v =>
    v.name.toLowerCase().includes("female") ||
    v.name.toLowerCase().includes("woman") ||
    /\bfiona\b|\bvictoria\b|\bsamantha\b|\bzira\b|\bhazel\b|\bmoira\b|\bnicky\b|\bkaren\b|\bveena\b|\btessa\b|\bkathy\b/i.test(v.name)
  );
  const maleVoices = voices.filter(v =>
    v.name.toLowerCase().includes("male") ||
    v.name.toLowerCase().includes("man") ||
    /\bdaniel\b|\balex\b|\bfrederick\b|\bralph\b|\bthomas\b|\blee\b|\bfred\b/i.test(v.name)
  );
  const otherVoices = voices.filter(v => !femaleVoices.includes(v) && !maleVoices.includes(v));

  const statusLabel = status === "speaking" ? "Speaking..." : status === "paused" ? "Paused" : "Ready to narrate";
  const statusColor = status === "speaking" ? "text-green-400" : status === "paused" ? "text-yellow-400" : "text-muted-foreground";

  return (
    <div className={cn(
      "rounded-2xl border p-4 transition-colors duration-300",
      isNightMode ? "bg-slate-900/80 border-white/10" : "bg-white/80 border-black/10",
      "backdrop-blur-md"
    )}>
      {/* Status badge */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Mic className="w-4 h-4 text-primary" />
          <span className="text-xs font-semibold uppercase tracking-widest text-primary">Narrator</span>
        </div>
        <div className="flex items-center gap-1.5">
          {status === "speaking" && (
            <span className="flex gap-0.5">
              {[0, 1, 2].map(i => (
                <motion.span
                  key={i}
                  className="block w-0.5 bg-green-400 rounded-full"
                  animate={{ height: ["6px", "14px", "6px"] }}
                  transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.15 }}
                />
              ))}
            </span>
          )}
          <span className={cn("text-xs font-medium", statusColor)}>{statusLabel}</span>
        </div>
      </div>

      {/* Main controls */}
      <div className="flex items-center gap-2 mb-3">
        <Button
          size="icon"
          variant="ghost"
          onClick={handleRestart}
          className="rounded-full w-8 h-8"
          title="Restart"
        >
          <SkipBack className="w-3.5 h-3.5" />
        </Button>

        {status === "idle" && (
          <Button
            size="icon"
            onClick={handlePlay}
            className="rounded-full w-11 h-11 bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/30"
            title="Play"
          >
            <Play className="w-5 h-5 ml-0.5" />
          </Button>
        )}
        {status === "speaking" && (
          <Button
            size="icon"
            onClick={handlePause}
            className="rounded-full w-11 h-11 bg-yellow-500 hover:bg-yellow-500/90 text-white shadow-lg shadow-yellow-500/30"
            title="Pause"
          >
            <Pause className="w-5 h-5" />
          </Button>
        )}
        {status === "paused" && (
          <Button
            size="icon"
            onClick={handleResume}
            className="rounded-full w-11 h-11 bg-green-500 hover:bg-green-500/90 text-white shadow-lg shadow-green-500/30"
            title="Resume"
          >
            <Play className="w-5 h-5 ml-0.5" />
          </Button>
        )}

        <Button
          size="icon"
          variant="ghost"
          onClick={handleStop}
          disabled={status === "idle"}
          className="rounded-full w-8 h-8 disabled:opacity-30"
          title="Stop"
        >
          <Square className="w-3.5 h-3.5 fill-current" />
        </Button>

        <div className="flex-1" />

        <Button
          size="icon"
          variant="ghost"
          onClick={() => setIsMuted(m => !m)}
          className="rounded-full w-8 h-8"
          title={isMuted ? "Unmute" : "Mute"}
        >
          {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </Button>

        <Button
          size="icon"
          variant="ghost"
          onClick={() => setShowSettings(s => !s)}
          className={cn("rounded-full w-8 h-8", showSettings && "bg-primary/20 text-primary")}
          title="Voice settings"
        >
          <Settings className="w-4 h-4" />
        </Button>
      </div>

      {/* Speed quick-control always visible */}
      <div className="flex items-center gap-3 text-xs">
        <span className={cn("w-10 shrink-0", isNightMode ? "text-white/50" : "text-black/50")}>Speed</span>
        <Slider
          value={[rate]}
          min={0.5} max={1.8} step={0.1}
          onValueChange={([v]) => setRate(v)}
          className="flex-1"
        />
        <span className={cn("w-8 text-right tabular-nums", isNightMode ? "text-white/50" : "text-black/50")}>{rate.toFixed(1)}x</span>
      </div>

      {/* Expanded settings panel */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="pt-3 mt-3 border-t border-black/5 dark:border-white/5 space-y-3">
              {/* Voice selector */}
              <div className="space-y-1.5">
                <span className="text-xs font-medium text-muted-foreground">Voice</span>
                <Select value={selectedVoiceURI} onValueChange={setSelectedVoiceURI}>
                  <SelectTrigger className="h-8 text-xs bg-transparent">
                    <SelectValue placeholder="Select a voice" />
                  </SelectTrigger>
                  <SelectContent className="max-h-52">
                    {femaleVoices.length > 0 && (
                      <>
                        <div className="px-2 py-1 text-xs font-semibold text-muted-foreground">Female</div>
                        {femaleVoices.map(v => (
                          <SelectItem key={v.voiceURI} value={v.voiceURI} className="text-xs">
                            {v.name} ({v.lang})
                          </SelectItem>
                        ))}
                      </>
                    )}
                    {maleVoices.length > 0 && (
                      <>
                        <div className="px-2 py-1 text-xs font-semibold text-muted-foreground">Male</div>
                        {maleVoices.map(v => (
                          <SelectItem key={v.voiceURI} value={v.voiceURI} className="text-xs">
                            {v.name} ({v.lang})
                          </SelectItem>
                        ))}
                      </>
                    )}
                    {otherVoices.length > 0 && (
                      <>
                        <div className="px-2 py-1 text-xs font-semibold text-muted-foreground">Other</div>
                        {otherVoices.map(v => (
                          <SelectItem key={v.voiceURI} value={v.voiceURI} className="text-xs">
                            {v.name} ({v.lang})
                          </SelectItem>
                        ))}
                      </>
                    )}
                    {voices.length === 0 && (
                      <div className="px-2 py-2 text-xs text-muted-foreground">No voices available</div>
                    )}
                  </SelectContent>
                </Select>
              </div>

              {/* Pitch */}
              <div className="flex items-center gap-3 text-xs">
                <span className={cn("w-10 shrink-0", isNightMode ? "text-white/50" : "text-black/50")}>Pitch</span>
                <Slider
                  value={[pitch]}
                  min={0.5} max={2.0} step={0.1}
                  onValueChange={([v]) => setPitch(v)}
                  className="flex-1"
                />
                <span className={cn("w-8 text-right tabular-nums", isNightMode ? "text-white/50" : "text-black/50")}>{pitch.toFixed(1)}</span>
              </div>

              {/* Volume */}
              <div className="flex items-center gap-3 text-xs">
                <span className={cn("w-10 shrink-0", isNightMode ? "text-white/50" : "text-black/50")}>Volume</span>
                <Slider
                  value={[volume]}
                  min={0} max={1} step={0.05}
                  onValueChange={([v]) => setVolume(v)}
                  className="flex-1"
                />
                <span className={cn("w-8 text-right tabular-nums", isNightMode ? "text-white/50" : "text-black/50")}>{Math.round(volume * 100)}%</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
