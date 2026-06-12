import React, { useState, useEffect } from "react";
import { useRoute } from "wouter";
import { useGetStory, useMakeStoryChoice, useToggleFavorite, getGetStoryQueryKey } from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";
import { Book, ChevronLeft, ChevronRight, Play, Pause, Volume2, Moon, Sun, CloudRain, Wind, Waves, ArrowLeft, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";

export function StoryReader() {
  const [, params] = useRoute("/story/:id");
  const id = params?.id ? parseInt(params.id, 10) : 0;
  
  const { data: story, isLoading } = useGetStory(id, { query: { enabled: !!id, queryKey: getGetStoryQueryKey(id) } });
  
  const [currentPage, setCurrentPage] = useState(0);
  const [isNightMode, setIsNightMode] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const queryClient = useQueryClient();
  const choiceMutation = useMakeStoryChoice({
    mutation: {
      onSuccess: (updatedStory) => {
        queryClient.setQueryData(getGetStoryQueryKey(id), updatedStory);
        setCurrentPage(prev => prev + 1);
      }
    }
  });

  const toggleFavMutation = useToggleFavorite({
    mutation: {
      onSuccess: (updatedStory) => {
        queryClient.setQueryData(getGetStoryQueryKey(id), updatedStory);
      }
    }
  });

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-background z-50 flex flex-col items-center justify-center">
        <Book className="w-12 h-12 text-primary animate-bounce mb-4" />
        <h2 className="text-2xl font-serif font-bold animate-pulse">Opening book...</h2>
      </div>
    );
  }

  if (!story) return null;

  // Split content into pages roughly by paragraphs
  const pages = story.content.split('\n\n').filter(p => p.trim().length > 0);
  // Add choices as the last page if they exist
  const totalPages = story.choices?.length ? pages.length + 1 : pages.length;

  const handleNext = () => {
    if (currentPage < totalPages - 1) setCurrentPage(p => p + 1);
  };
  
  const handlePrev = () => {
    if (currentPage > 0) setCurrentPage(p => p - 1);
  };

  const handleChoice = (choice: string) => {
    choiceMutation.mutate({ id, data: { choice } });
  };

  return (
    <div className={cn(
      "fixed inset-0 z-50 flex flex-col transition-colors duration-700 font-sans",
      isNightMode ? "bg-[#0a0f1c] text-slate-300" : "bg-[#f8f5ee] text-slate-800"
    )}>
      {/* Top Bar */}
      <header className="h-16 flex items-center justify-between px-6 border-b border-black/5 dark:border-white/5 bg-transparent relative z-10">
        <Link href="/stories">
          <Button variant="ghost" className="gap-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5">
            <ArrowLeft className="w-4 h-4" /> Library
          </Button>
        </Link>
        <div className="font-serif font-bold text-lg hidden md:block">{story.title}</div>
        <div className="flex items-center gap-2">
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

      {/* Reader Area */}
      <main className="flex-1 relative overflow-hidden flex items-center justify-center p-4 md:p-12">
        <div className="w-full max-w-4xl relative aspect-[3/4] md:aspect-[16/9] perspective-1000">
          
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={currentPage}
              initial={{ opacity: 0, rotateY: 10, x: 50 }}
              animate={{ opacity: 1, rotateY: 0, x: 0 }}
              exit={{ opacity: 0, rotateY: -10, x: -50 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                "absolute inset-0 rounded-2xl md:rounded-r-2xl shadow-2xl p-8 md:p-16 flex flex-col justify-center origin-left",
                isNightMode ? "bg-[#151b2b] shadow-black/50" : "bg-white shadow-black/10"
              )}
            >
              {currentPage === 0 && story.illustrationUrl && (
                <div className="w-full h-48 md:h-64 rounded-xl overflow-hidden mb-8 border-4 border-black/5 dark:border-white/5">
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
                <div className="prose prose-lg md:prose-2xl max-w-none dark:prose-invert font-serif leading-loose">
                  <p className="first-letter:text-5xl first-letter:font-bold first-letter:mr-1 first-letter:float-left first-letter:text-primary">
                    {pages[currentPage]}
                  </p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Navigation Controls */}
          <div className="absolute inset-y-0 -left-4 md:-left-12 flex items-center">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={handlePrev} 
              disabled={currentPage === 0}
              className="w-12 h-12 rounded-full bg-white/50 dark:bg-black/50 backdrop-blur shadow-lg border border-black/5 dark:border-white/5 hover:scale-110 transition-transform disabled:opacity-0"
            >
              <ChevronLeft className="w-8 h-8" />
            </Button>
          </div>
          <div className="absolute inset-y-0 -right-4 md:-right-12 flex items-center">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={handleNext} 
              disabled={currentPage === totalPages - 1}
              className="w-12 h-12 rounded-full bg-white/50 dark:bg-black/50 backdrop-blur shadow-lg border border-black/5 dark:border-white/5 hover:scale-110 transition-transform disabled:opacity-0"
            >
              <ChevronRight className="w-8 h-8" />
            </Button>
          </div>
        </div>
      </main>

      {/* Bottom Bar */}
      <footer className="h-20 border-t border-black/5 dark:border-white/5 bg-transparent flex items-center justify-between px-6 relative z-10">
        <div className="flex items-center gap-4">
          <Button 
            variant="outline" 
            size="icon" 
            onClick={() => setIsPlaying(!isPlaying)}
            className="rounded-full border-black/10 dark:border-white/10"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
          </Button>
          <div className="hidden sm:flex items-center gap-2">
            <Button variant="ghost" size="icon" className="rounded-full opacity-50 hover:opacity-100"><CloudRain className="w-4 h-4" /></Button>
            <Button variant="ghost" size="icon" className="rounded-full opacity-50 hover:opacity-100"><Wind className="w-4 h-4" /></Button>
            <Button variant="ghost" size="icon" className="rounded-full opacity-50 hover:opacity-100"><Waves className="w-4 h-4" /></Button>
          </div>
        </div>

        <div className="text-sm font-medium tracking-widest text-black/40 dark:text-white/40">
          PAGE {currentPage + 1} OF {totalPages}
        </div>

        <div className="w-1/3 max-w-[200px] h-1 bg-black/10 dark:bg-white/10 rounded-full overflow-hidden">
          <div 
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${((currentPage + 1) / totalPages) * 100}%` }}
          />
        </div>
      </footer>
    </div>
  );
}
