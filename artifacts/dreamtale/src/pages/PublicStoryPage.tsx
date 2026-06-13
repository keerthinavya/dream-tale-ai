/**
 * PublicStoryPage — beautiful read-only story viewer for shared links.
 * Accessible at /share/:id — no login required.
 * Includes the StoryNarrator for audiobook listening.
 */
import React, { useState } from "react";
import { useRoute, Link } from "wouter";
import { useGetStory, getGetStoryQueryKey } from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";
import { Book, ChevronLeft, ChevronRight, Moon, Sun, Sparkles, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { StoryNarrator } from "@/components/StoryNarrator";

const UNIVERSE_LABELS: Record<string, string> = {
  adventure: "🗺️ Adventure",
  princess: "👸 Princess & Fairy Tales",
  disney: "✨ Disney Magic",
  animals: "🦁 Animal Kingdom",
  fantasy: "🐉 Fantasy",
  "space-science": "🚀 Space & Science",
  "hindu-mythology": "🕉️ Hindu Mythology",
  bible: "✝️ Bible Stories",
  "moral-educational": "📚 Educational",
};

const LANG_NAMES: Record<string, string> = {
  en: "English", hi: "Hindi", te: "Telugu", ta: "Tamil",
  kn: "Kannada", ml: "Malayalam", es: "Spanish", fr: "French",
  de: "German", ja: "Japanese", zh: "Chinese", ar: "Arabic",
};

export function PublicStoryPage() {
  const [, params] = useRoute("/share/:id");
  const id = params?.id ? parseInt(params.id, 10) : 0;

  const { data: story, isLoading, isError } = useGetStory(id, {
    query: { enabled: !!id, queryKey: getGetStoryQueryKey(id) },
  });

  const [currentPage, setCurrentPage] = useState(0);
  const [isNightMode, setIsNightMode] = useState(false);
  const [showNarrator, setShowNarrator] = useState(false);
  const [activeSentenceIdx, setActiveSentenceIdx] = useState(-1);

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-[#0a0f1c] flex flex-col items-center justify-center gap-4">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
        >
          <Sparkles className="w-12 h-12 text-primary" />
        </motion.div>
        <p className="text-white/60 animate-pulse font-serif text-lg">Opening storybook...</p>
      </div>
    );
  }

  if (isError || !story) {
    return (
      <div className="fixed inset-0 bg-[#0a0f1c] flex flex-col items-center justify-center gap-6 p-8 text-center">
        <Book className="w-16 h-16 text-white/20" />
        <div>
          <h1 className="text-2xl font-serif font-bold text-white mb-2">Story not found</h1>
          <p className="text-white/50">This story may be private or no longer available.</p>
        </div>
        <Link href="/">
          <Button className="rounded-full gap-2">
            <Home className="w-4 h-4" /> Go to DreamTale AI
          </Button>
        </Link>
      </div>
    );
  }

  const pages = story.content.split("\n\n").filter((p) => p.trim().length > 0);
  const totalPages = story.choices?.length ? pages.length + 1 : pages.length;
  const fullStoryText = pages.join(" ");
  const readingMinutes = Math.max(1, Math.round(story.content.split(" ").length / 200));

  // Sentence offset calculation for highlighting
  const getSentencePage = (sentenceIdx: number): number => {
    if (sentenceIdx < 0) return currentPage;
    let count = 0;
    for (let pi = 0; pi < pages.length; pi++) {
      const ps = pages[pi].split(/(?<=[.!?])\s+/).map(s => s.trim()).filter(s => s.length > 0);
      count += ps.length;
      if (sentenceIdx < count) return pi;
    }
    return pages.length - 1;
  };

  const handleSentenceChange = (idx: number) => {
    setActiveSentenceIdx(idx);
    if (idx >= 0) {
      const target = getSentencePage(idx);
      if (target !== currentPage && target < pages.length) setCurrentPage(target);
    }
  };

  const renderHighlightedText = (pageText: string, pageIndex: number) => {
    let offset = 0;
    for (let i = 0; i < pageIndex; i++) {
      offset += pages[i].split(/(?<=[.!?])\s+/).map(s => s.trim()).filter(s => s.length > 0).length;
    }
    const sentences = pageText.split(/(?<=[.!?])\s+/).map(s => s.trim()).filter(s => s.length > 0);
    return (
      <span>
        {sentences.map((sentence, i) => {
          const isActive = offset + i === activeSentenceIdx;
          return (
            <span key={i} className={cn(
              "transition-colors duration-300 rounded",
              isActive ? "bg-amber-300/40 text-amber-900 dark:bg-amber-400/30 dark:text-amber-200 px-0.5" : ""
            )}>
              {sentence}{i < sentences.length - 1 ? " " : ""}
            </span>
          );
        })}
      </span>
    );
  };

  return (
    <div className={cn(
      "min-h-screen flex flex-col transition-colors duration-700",
      isNightMode ? "bg-[#0a0f1c] text-slate-300" : "bg-[#f8f5ee] text-slate-800"
    )}>
      {/* ── Top bar ── */}
      <header className={cn(
        "sticky top-0 z-20 h-14 flex items-center justify-between px-4 md:px-8 border-b",
        isNightMode ? "bg-[#0a0f1c]/90 border-white/5" : "bg-[#f8f5ee]/90 border-black/5",
        "backdrop-blur-md"
      )}>
        <Link href="/">
          <Button variant="ghost" size="sm" className="gap-2 rounded-full text-xs">
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            <span className="font-semibold">DreamTale AI</span>
          </Button>
        </Link>

        <div className="hidden md:block text-sm font-serif font-semibold truncate max-w-xs opacity-70">
          {story.title}
        </div>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsNightMode(!isNightMode)}
          className="rounded-full w-8 h-8"
        >
          {isNightMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </Button>
      </header>

      {/* ── Story meta (shown once at top) ── */}
      <div className="max-w-3xl mx-auto w-full px-4 pt-8 pb-4">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-6"
        >
          {/* Universe badge */}
          <span className={cn(
            "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium mb-4",
            isNightMode ? "bg-primary/20 text-primary" : "bg-primary/10 text-primary"
          )}>
            {UNIVERSE_LABELS[story.universe] ?? story.universe}
          </span>

          <h1 className="font-serif font-bold text-2xl md:text-4xl mb-3 leading-tight">
            {story.title}
          </h1>

          <div className={cn("flex items-center justify-center gap-3 text-xs flex-wrap", isNightMode ? "text-white/40" : "text-black/40")}>
            {story.characterName && <span>🌟 {story.characterName}</span>}
            {story.language && <span>🌍 {LANG_NAMES[story.language] ?? story.language}</span>}
            <span>📖 {readingMinutes} min read</span>
          </div>
        </motion.div>

        {/* ── Listen button ── */}
        <div className="flex justify-center mb-6">
          <Button
            variant={showNarrator ? "default" : "outline"}
            size="sm"
            onClick={() => setShowNarrator(s => !s)}
            className={cn(
              "rounded-full gap-2 px-5",
              showNarrator
                ? "bg-primary text-white hover:bg-primary/90"
                : isNightMode ? "border-white/20 text-white hover:bg-white/10" : ""
            )}
          >
            <Book className="w-4 h-4" />
            {showNarrator ? "Hide Narrator" : "🎧 Listen to Story"}
          </Button>
        </div>

        {/* Narrator panel */}
        <AnimatePresence>
          {showNarrator && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden mb-6"
            >
              <StoryNarrator
                text={fullStoryText}
                language={story.language ?? "en"}
                isNightMode={isNightMode}
                onSentenceChange={handleSentenceChange}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Book reader ── */}
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 pb-8">
        <div className="relative">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={currentPage}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                "rounded-2xl shadow-xl p-8 md:p-12 min-h-[320px] flex flex-col justify-center",
                isNightMode ? "bg-[#151b2b]" : "bg-white"
              )}
            >
              {/* Illustration on first page */}
              {currentPage === 0 && story.illustrationUrl && (
                <div className="w-full h-48 md:h-64 rounded-xl overflow-hidden mb-8 border-4 border-black/5">
                  <img src={story.illustrationUrl} alt="" className="w-full h-full object-cover" />
                </div>
              )}

              {/* Choices page */}
              {currentPage === pages.length && story.choices?.length ? (
                <div className="text-center">
                  <h3 className="font-serif text-xl mb-6 opacity-70">What happens next?</h3>
                  <div className="flex flex-col gap-3 max-w-md mx-auto">
                    {story.choices.map((choice, idx) => (
                      <div
                        key={idx}
                        className={cn(
                          "py-3 px-5 rounded-xl text-left text-sm border",
                          isNightMode ? "border-white/10 bg-white/5" : "border-primary/20 bg-primary/5"
                        )}
                      >
                        {choice}
                      </div>
                    ))}
                  </div>
                  <p className={cn("mt-4 text-xs", isNightMode ? "text-white/30" : "text-black/30")}>
                    Create an account to make choices and continue the story!
                  </p>
                </div>
              ) : (
                <div className="prose prose-lg md:prose-xl max-w-none font-serif leading-loose">
                  <p className={cn(
                    "first-letter:text-5xl first-letter:font-bold first-letter:mr-1 first-letter:float-left first-letter:text-primary",
                    isNightMode ? "text-slate-200" : "text-slate-800"
                  )}>
                    {renderHighlightedText(pages[currentPage] ?? "", currentPage)}
                  </p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Page nav arrows */}
          <div className="flex items-center justify-between mt-6 gap-4">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
              disabled={currentPage === 0}
              className={cn("rounded-full w-10 h-10 disabled:opacity-30",
                isNightMode ? "border-white/20 bg-white/5 hover:bg-white/10" : "")}
            >
              <ChevronLeft className="w-5 h-5" />
            </Button>

            <div className="flex-1 flex flex-col items-center gap-2">
              {/* Progress bar */}
              <div className={cn("w-full h-1.5 rounded-full overflow-hidden", isNightMode ? "bg-white/10" : "bg-black/10")}>
                <div
                  className="h-full bg-primary rounded-full transition-all duration-300"
                  style={{ width: `${((currentPage + 1) / totalPages) * 100}%` }}
                />
              </div>
              <span className={cn("text-xs tabular-nums", isNightMode ? "text-white/30" : "text-black/30")}>
                Page {currentPage + 1} of {totalPages}
              </span>
            </div>

            <Button
              variant="outline"
              size="icon"
              onClick={() => setCurrentPage(p => Math.min(totalPages - 1, p + 1))}
              disabled={currentPage === totalPages - 1}
              className={cn("rounded-full w-10 h-10 disabled:opacity-30",
                isNightMode ? "border-white/20 bg-white/5 hover:bg-white/10" : "")}
            >
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Moral lesson */}
        {story.moralLesson && currentPage === totalPages - 1 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              "mt-6 rounded-2xl p-5 border",
              isNightMode ? "bg-primary/20 border-primary/30" : "bg-primary/5 border-primary/20"
            )}
          >
            <p className="text-xs font-semibold text-primary uppercase tracking-wider mb-1">✨ Moral of the story</p>
            <p className={cn("text-sm font-serif italic", isNightMode ? "text-white/80" : "text-slate-700")}>
              {story.moralLesson}
            </p>
          </motion.div>
        )}

        {/* CTA */}
        <div className={cn(
          "mt-8 rounded-2xl p-6 text-center border",
          isNightMode ? "bg-white/5 border-white/10" : "bg-white border-black/5"
        )}>
          <Sparkles className="w-8 h-8 text-primary mx-auto mb-3" />
          <h3 className="font-serif font-bold text-lg mb-1">Create your own magical story</h3>
          <p className={cn("text-sm mb-4", isNightMode ? "text-white/50" : "text-black/40")}>
            Personalised AI stories for children — free to try.
          </p>
          <Link href="/">
            <Button className="rounded-full px-6 gap-2">
              <Sparkles className="w-4 h-4" /> Try DreamTale AI Free
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
}
