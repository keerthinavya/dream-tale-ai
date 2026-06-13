/**
 * SharePanel — story sharing, PDF export, and privacy controls for DreamTale AI.
 * Uses the Web Share API for native mobile sharing; falls back to clipboard + links.
 * PDF generation is fully client-side via jsPDF (no paid API).
 */
import React, { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, Link2, Check, Download, Mail, MessageCircle,
  Globe, Lock, EyeOff, Eye, Share2, Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { downloadStoryPDF, type PDFStoryData } from "@/lib/pdfExport";

const UNIVERSE_LABELS: Record<string, string> = {
  adventure: "Adventure", princess: "Princess & Fairy Tales",
  disney: "Disney Magic", animals: "Animal Kingdom",
  fantasy: "Fantasy", "space-science": "Space & Science",
  "hindu-mythology": "Hindu Mythology", bible: "Bible Stories",
  "moral-educational": "Educational",
};

const LANG_FLAGS: Record<string, string> = {
  en: "🇺🇸", hi: "🇮🇳", te: "🇮🇳", ta: "🇮🇳", kn: "🇮🇳", ml: "🇮🇳",
  es: "🇪🇸", fr: "🇫🇷", de: "🇩🇪", ja: "🇯🇵", zh: "🇨🇳", ar: "🇸🇦",
};

export interface StoryShareData extends PDFStoryData {
  isPublic: boolean;
  hideChildName: boolean;
}

interface SharePanelProps {
  story: StoryShareData;
  isNightMode: boolean;
  onClose: () => void;
  onPrivacyChange: (isPublic: boolean, hideChildName: boolean) => void;
}

export function SharePanel({ story, isNightMode, onClose, onPrivacyChange }: SharePanelProps) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const [isExportingPDF, setIsExportingPDF] = useState(false);
  const [isPublic, setIsPublic] = useState(story.isPublic);
  const [hideChildName, setHideChildName] = useState(story.hideChildName);
  const [savingPrivacy, setSavingPrivacy] = useState(false);

  // The shareable public URL
  const shareUrl = `${window.location.origin}/share/${story.id}`;
  const readingMinutes = Math.max(1, Math.round(story.content.split(" ").length / 200));
  const universeLabel = UNIVERSE_LABELS[story.universe] ?? story.universe;
  const langFlag = LANG_FLAGS[story.language ?? "en"] ?? "🌍";

  // ── Copy link ──────────────────────────────────────────────────────────────
  const handleCopyLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast({ title: "Link copied! Share it with family and friends. 🔗" });
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast({ title: "Could not copy — please copy the link manually.", variant: "destructive" });
    }
  }, [shareUrl, toast]);

  // ── Web Share API (native mobile sheet) ────────────────────────────────────
  const handleNativeShare = useCallback(async () => {
    if (typeof navigator.share !== "function") {
      toast({ title: "Native sharing not supported on this browser. Use the copy link button." });
      return;
    }
    try {
      await navigator.share({
        title: story.title,
        text: `Read "${story.title}" — a personalised AI story from DreamTale AI ✨`,
        url: shareUrl,
      });
    } catch {
      // User cancelled — no action needed
    }
  }, [story.title, shareUrl, toast]);

  // ── WhatsApp share ─────────────────────────────────────────────────────────
  const handleWhatsApp = () => {
    const text = encodeURIComponent(
      `✨ Read "${story.title}" — a personalised AI story from DreamTale AI!\n\n${shareUrl}`
    );
    window.open(`https://wa.me/?text=${text}`, "_blank", "noopener");
  };

  // ── Email share ────────────────────────────────────────────────────────────
  const handleEmail = () => {
    const subject = encodeURIComponent(`A magical story: ${story.title}`);
    const body = encodeURIComponent(
      `Hi!\n\nI wanted to share this wonderful personalised story with you:\n\n"${story.title}"\n\nRead it here: ${shareUrl}\n\nCreated with DreamTale AI — the magical AI storytelling app for children.`
    );
    window.open(`mailto:?subject=${subject}&body=${body}`, "_self");
  };

  // ── PDF export ─────────────────────────────────────────────────────────────
  const handleDownloadPDF = async () => {
    setIsExportingPDF(true);
    try {
      await downloadStoryPDF(story);
      toast({ title: "PDF downloaded! 📄" });
    } catch (err) {
      console.error(err);
      toast({ title: "PDF export failed. Please try again.", variant: "destructive" });
    } finally {
      setIsExportingPDF(false);
    }
  };

  // ── Privacy save ───────────────────────────────────────────────────────────
  const handleSavePrivacy = async (newPublic: boolean, newHide: boolean) => {
    setSavingPrivacy(true);
    try {
      await onPrivacyChange(newPublic, newHide);
      toast({ title: newPublic ? "Story is now public — anyone with the link can view it." : "Story set to private." });
    } finally {
      setSavingPrivacy(false);
    }
  };

  const surface = isNightMode ? "bg-[#1a1f35] border-white/10 text-slate-200" : "bg-white border-black/10 text-slate-800";
  const muted = isNightMode ? "text-white/50" : "text-black/40";
  const badgeBg = isNightMode ? "bg-white/10" : "bg-slate-100";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      <motion.div
        initial={{ scale: 0.92, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.92, y: 20 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className={cn("relative rounded-3xl border shadow-2xl w-full max-w-md overflow-hidden", surface)}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={cn("px-6 pt-6 pb-4 border-b", isNightMode ? "border-white/10" : "border-black/5")}>
          <div className="flex items-center justify-between mb-1">
            <h2 className="font-serif font-bold text-xl flex items-center gap-2">
              <Share2 className="w-5 h-5 text-primary" /> Share Story
            </h2>
            <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full w-8 h-8">
              <X className="w-4 h-4" />
            </Button>
          </div>

          {/* Story card preview */}
          <div className={cn("mt-3 rounded-2xl p-4 flex gap-3 items-start", badgeBg)}>
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-violet-500 flex items-center justify-center text-2xl flex-shrink-0">
              📖
            </div>
            <div className="min-w-0">
              <p className="font-semibold truncate text-sm">{story.title}</p>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <span className={cn("text-xs", muted)}>{universeLabel}</span>
                <span className={cn("text-xs", muted)}>·</span>
                <span className={cn("text-xs", muted)}>{langFlag} {readingMinutes} min read</span>
              </div>
            </div>
          </div>
        </div>

        <div className="px-6 py-5 space-y-5 max-h-[65vh] overflow-y-auto">
          {/* Copy link row */}
          <div>
            <p className={cn("text-xs font-semibold uppercase tracking-wider mb-2", muted)}>Share link</p>
            <div className={cn("flex items-center gap-2 rounded-xl border px-3 py-2.5", isNightMode ? "border-white/10 bg-white/5" : "border-black/10 bg-slate-50")}>
              <span className={cn("text-xs flex-1 truncate font-mono", muted)}>{shareUrl}</span>
              <Button
                size="sm"
                onClick={handleCopyLink}
                className={cn("rounded-lg h-7 gap-1.5 text-xs px-3 shrink-0",
                  copied ? "bg-green-500 hover:bg-green-500" : "bg-primary hover:bg-primary/90")}
              >
                {copied ? <Check className="w-3 h-3" /> : <Link2 className="w-3 h-3" />}
                {copied ? "Copied!" : "Copy"}
              </Button>
            </div>
          </div>

          {/* Share buttons */}
          <div>
            <p className={cn("text-xs font-semibold uppercase tracking-wider mb-2", muted)}>Share via</p>
            <div className="grid grid-cols-2 gap-2">
              {typeof navigator.share === "function" && (
                <Button
                  variant="outline"
                  className={cn("rounded-xl gap-2 h-11 text-sm", isNightMode ? "border-white/10 hover:bg-white/10" : "")}
                  onClick={handleNativeShare}
                >
                  <Share2 className="w-4 h-4" /> Share…
                </Button>
              )}
              <Button
                variant="outline"
                className={cn("rounded-xl gap-2 h-11 text-sm", isNightMode ? "border-white/10 hover:bg-white/10" : "")}
                onClick={handleWhatsApp}
              >
                <MessageCircle className="w-4 h-4 text-green-500" /> WhatsApp
              </Button>
              <Button
                variant="outline"
                className={cn("rounded-xl gap-2 h-11 text-sm", isNightMode ? "border-white/10 hover:bg-white/10" : "")}
                onClick={handleEmail}
              >
                <Mail className="w-4 h-4 text-blue-500" /> Email
              </Button>
              <Button
                variant="outline"
                className={cn("rounded-xl gap-2 h-11 text-sm", isNightMode ? "border-white/10 hover:bg-white/10" : "")}
                onClick={handleDownloadPDF}
                disabled={isExportingPDF}
              >
                {isExportingPDF
                  ? <><Loader2 className="w-4 h-4 animate-spin" /> Exporting…</>
                  : <><Download className="w-4 h-4 text-violet-500" /> Download PDF</>}
              </Button>
            </div>
          </div>

          {/* Privacy settings */}
          <div>
            <p className={cn("text-xs font-semibold uppercase tracking-wider mb-2", muted)}>Privacy</p>
            <div className={cn("rounded-2xl border divide-y overflow-hidden", isNightMode ? "border-white/10 divide-white/10" : "border-black/10 divide-black/10")}>
              {/* Public toggle */}
              <button
                className={cn("w-full flex items-center gap-3 px-4 py-3 text-left transition-colors",
                  isNightMode ? "hover:bg-white/5" : "hover:bg-slate-50")}
                onClick={() => {
                  const next = !isPublic;
                  setIsPublic(next);
                  handleSavePrivacy(next, hideChildName);
                }}
                disabled={savingPrivacy}
              >
                <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0",
                  isPublic ? "bg-green-500/15" : "bg-slate-200/50 dark:bg-white/10")}>
                  {isPublic ? <Globe className="w-4 h-4 text-green-500" /> : <Lock className="w-4 h-4 text-slate-400" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{isPublic ? "Public — anyone with the link can view" : "Private — only you can view"}</p>
                  <p className={cn("text-xs mt-0.5", muted)}>Tap to {isPublic ? "make private" : "make public"}</p>
                </div>
                <div className={cn("w-10 h-5 rounded-full transition-colors flex-shrink-0 relative",
                  isPublic ? "bg-green-500" : isNightMode ? "bg-white/20" : "bg-slate-300")}>
                  <div className={cn("absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all",
                    isPublic ? "left-5" : "left-0.5")} />
                </div>
              </button>

              {/* Hide child name */}
              <button
                className={cn("w-full flex items-center gap-3 px-4 py-3 text-left transition-colors",
                  isNightMode ? "hover:bg-white/5" : "hover:bg-slate-50")}
                onClick={() => {
                  const next = !hideChildName;
                  setHideChildName(next);
                  handleSavePrivacy(isPublic, next);
                }}
                disabled={savingPrivacy}
              >
                <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0",
                  hideChildName ? "bg-amber-500/15" : "bg-slate-200/50 dark:bg-white/10")}>
                  {hideChildName ? <EyeOff className="w-4 h-4 text-amber-500" /> : <Eye className="w-4 h-4 text-slate-400" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">Hide child's name</p>
                  <p className={cn("text-xs mt-0.5", muted)}>
                    {hideChildName ? "Child's name is hidden in the shared view" : "Child's name appears in the shared view"}
                  </p>
                </div>
                <div className={cn("w-10 h-5 rounded-full transition-colors flex-shrink-0 relative",
                  hideChildName ? "bg-amber-500" : isNightMode ? "bg-white/20" : "bg-slate-300")}>
                  <div className={cn("absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all",
                    hideChildName ? "left-5" : "left-0.5")} />
                </div>
              </button>
            </div>
          </div>

          {/* Public notice */}
          {!isPublic && (
            <p className={cn("text-xs text-center", muted)}>
              Make the story public so anyone with the link can read it.
            </p>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
