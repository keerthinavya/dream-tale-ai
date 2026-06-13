import React, { useState, useCallback } from "react";
import { useRoute } from "wouter";
import {
  useGetStory,
  useMakeStoryChoice,
  useToggleFavorite,
  useUpdateStoryPrivacy,
  getGetStoryQueryKey,
} from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";
import { Book, ChevronLeft, ChevronRight, Moon, Sun, ArrowLeft, Star, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { StoryNarrator } from "@/components/StoryNarrator";
import { SharePanel } from "@/components/SharePanel";

export function StoryReader() {
  const [, params] = useRoute("/story/:id");
  const id = params?.id ? parseInt(params.id, 10) : 0;

  const { data: story, isLoading } = useGetStory(id, {
    query: { enabled: !!id, queryKey: getGetStoryQueryKey(id) },
  });

  const [currentPage, setCurrentPage] = useState(0);
  const [isNightMode, setIsNightMode] = useState(false);
  const [activeSentenceIdx, setActiveSentenceIdx] = useState(-1);
  const [showNarrator, setShowNarrator] = useState(false);
  const [showShare, setShowShare] = useState(false);

  const queryClient = useQueryClient();

  const choiceMutation = useMakeStoryChoice({
    mutation: {
      onSuccess: (updatedStory) => {
        queryClient.setQueryData(getGetStoryQueryKey(id), updatedStory);
        setCurrentPage((prev) => prev + 1);
      },
    },
  });

  const toggleFavMutation = useToggleFavorite({
    mutation: {
      onSuccess: (updatedStory) => {
        queryClient.setQueryData(getGetStoryQueryKey(id), updatedStory);
      },
    },
  });

  const privacyMutation = useUpdateStoryPrivacy({
    mutation: {
      onSuccess: (updatedStory) => {
        queryClient.setQueryData(getGetStoryQueryKey(id), updatedStory);
      },
    },
  });

  const handlePrivacyChange = useCallback(
    async (isPublic: boolean, hideChildName: boolean) => {
      await privacyMutation.mutateAsync({ id, data: { isPublic, hideChildName } });
    },
    [id, privacyMutation]
  );

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-background z-50 flex flex-col items-center justify-center">
        <Book className="w-12 h-12 text-primary animate-bounce mb-4" />
        <h2 className="text-2xl font-serif font-bold animate-pulse">Opening book...</h2>
      </div>
    );
  }

  if (!story) return null;

  const pages = story.content.split("\n\n").filter((p) => p.trim().length > 0);
  const totalPages = story.choices?.length ? pages.length + 1 : pages.length;
  const fullStoryText = pages.join(" ");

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

  const handleNext = () => { if (currentPage < totalPages - 1) setCurrentPage(p => p + 1); };
  const handlePrev = () => { if (currentPage > 0) setCurrentPage(p => p - 1); };
  const handleChoice = (choice: string) => { choiceMutation.mutate({ id, data: { choice } }); };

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
    <>
      <div className={cn(
        "fixed inset-0 z-50 flex flex-col transition-colors duration-700 font-sans",
        isNightMode ? "bg-[#0a0f1c] text-slate-300" : "bg-[#f8f5ee] text-slate-800"
      )}>
        {/* ── Top bar ── */}
        <header className="h-16 flex items-center justify-between px-6 border-b border-black/5 dark:border-white/5 bg-transparent relative z-10 flex-shrink-0">
          <Link href="/stories">
            <Button variant="ghost" className="gap-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5">
              <ArrowLeft className="w-4 h-4" /> Library
            </Button>
          </Link>
          <div className="font-serif font-bold text-lg hidden md:block truncate max-w-xs">
            {story.title}
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowShare(true)}
              className="rounded-full hover:bg-black/5 dark:hover:bg-white/5"
              title="Share story"
            >
              <Share2 className="w-5 h-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => toggleFavMutation.mutate({ id })}
              className="rounded-full hover:bg-black/5 dark:hover:bg-white/5"
            >
              <Star className={cn("w-5 h-5", story.isFavorite ? "fill-yellow-400 text-yellow-400" : "")} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsNightMode(!isNightMode)}
              className="rounded-full hover:bg-black/5 dark:hover:bg-white/5"
            >
              {isNightMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </Button>
          </div>
        </header>

        {/* ── Reader area ── */}
        <main className="flex-1 relative overflow-hidden flex items-center justify-center p-4 md:p-10 min-h-0">
          <div className="w-full max-w-4xl h-full flex flex-col gap-4">
            {/* Book page */}
            <div className="flex-1 relative perspective-1000 min-h-0">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={currentPage}
                  initial={{ opacity: 0, rotateY: 10, x: 50 }}
                  animate={{ opacity: 1, rotateY: 0, x: 0 }}
                  exit={{ opacity: 0, rotateY: -10, x: -50 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className={cn(
                    "absolute inset-0 rounded-2xl shadow-2xl p-8 md:p-14 flex flex-col justify-center origin-left overflow-y-auto",
                    isNightMode ? "bg-[#151b2b] shadow-black/50" : "bg-white shadow-black/10"
                  )}
                >
                  {currentPage === 0 && story.illustrationUrl && (
                    <div className="w-full h-40 md:h-56 rounded-xl overflow-hidden mb-6 border-4 border-black/5">
                      <img src={story.illustrationUrl} alt="" className="w-full h-full object-cover" />
                    </div>
                  )}

                  {currentPage === pages.length && story.choices?.length ? (
                    <div className="text-center">
                      <h3 className="font-serif text-2xl mb-8">What happens next?</h3>
                      <div className="flex flex-col gap-4 max-w-md mx-auto">
                        {story.choices.map((choice, idx) => (
                          <Button
                            key={idx}
                            onClick={() => handleChoice(choice)}
                            disabled={choiceMutation.isPending}
                            className={cn(
                              "h-auto py-4 px-6 text-lg rounded-xl whitespace-normal text-left justify-start",
                              isNightMode ? "bg-white/10 hover:bg-white/20 text-white" : "bg-primary text-white hover:bg-primary/90"
                            )}
                          >
                            {choice}
                          </Button>
                        ))}
                      </div>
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

              {/* Navigation arrows */}
              <div className="absolute inset-y-0 -left-4 md:-left-14 flex items-center pointer-events-none">
                <Button
                  variant="ghost" size="icon" onClick={handlePrev} disabled={currentPage === 0}
                  className="w-12 h-12 rounded-full bg-white/60 dark:bg-black/60 backdrop-blur shadow-lg border border-black/5 dark:border-white/5 hover:scale-110 transition-transform disabled:opacity-0 pointer-events-auto"
                >
                  <ChevronLeft className="w-8 h-8" />
                </Button>
              </div>
              <div className="absolute inset-y-0 -right-4 md:-right-14 flex items-center pointer-events-none">
                <Button
                  variant="ghost" size="icon" onClick={handleNext} disabled={currentPage === totalPages - 1}
                  className="w-12 h-12 rounded-full bg-white/60 dark:bg-black/60 backdrop-blur shadow-lg border border-black/5 dark:border-white/5 hover:scale-110 transition-transform disabled:opacity-0 pointer-events-auto"
                >
                  <ChevronRight className="w-8 h-8" />
                </Button>
              </div>
            </div>

            {/* Narrator panel */}
            <AnimatePresence>
              {showNarrator && (
                <motion.div
                  initial={{ opacity: 0, y: 20, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: "auto" }}
                  exit={{ opacity: 0, y: 20, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden flex-shrink-0"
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
        </main>

        {/* ── Bottom bar ── */}
        <footer className="flex-shrink-0 h-16 border-t border-black/5 dark:border-white/5 bg-transparent flex items-center justify-between px-6 relative z-10">
          <Button
            variant={showNarrator ? "default" : "outline"}
            size="sm"
            onClick={() => setShowNarrator(s => !s)}
            className={cn(
              "rounded-full gap-2 text-sm",
              showNarrator ? "bg-primary text-white hover:bg-primary/90" : "border-black/10 dark:border-white/10"
            )}
          >
            <Book className="w-4 h-4" />
            {showNarrator ? "Hide Narrator" : "🎧 Listen"}
          </Button>

          <div className="text-xs font-medium tracking-widest text-black/40 dark:text-white/40 tabular-nums">
            {currentPage + 1} / {totalPages}
          </div>

          <div className="w-1/3 max-w-[180px] h-1.5 bg-black/10 dark:bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-300 rounded-full"
              style={{ width: `${((currentPage + 1) / totalPages) * 100}%` }}
            />
          </div>
        </footer>
      </div>

      {/* ── Share panel (modal overlay) ── */}
      <AnimatePresence>
        {showShare && (
          <SharePanel
            story={{
              id: story.id,
              title: story.title,
              content: story.content,
              universe: story.universe,
              language: story.language,
              characterName: story.characterName,
              moralLesson: story.moralLesson,
              createdAt: story.createdAt,
              isPublic: story.isPublic ?? false,
              hideChildName: story.hideChildName ?? false,
            }}
            isNightMode={isNightMode}
            onClose={() => setShowShare(false)}
            onPrivacyChange={handlePrivacyChange}
          />
        )}
      </AnimatePresence>
    </>
  );
}
