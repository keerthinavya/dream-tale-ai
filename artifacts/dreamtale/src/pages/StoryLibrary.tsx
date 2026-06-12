import React, { useState } from "react";
import { Link } from "wouter";
import { useListStories, useDeleteStory, useToggleFavorite, getListStoriesQueryKey } from "@workspace/api-client-react";
import { BookOpen, Star, Trash2, Loader2, Sparkles, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function StoryLibrary() {
  const [universeFilter, setUniverseFilter] = useState<string>("all");
  const [filterFavorite, setFilterFavorite] = useState<boolean>(false);

  const queryParams = {
    ...(universeFilter !== "all" && { universe: universeFilter }),
    ...(filterFavorite && { isFavorite: true })
  };

  const { data: stories, isLoading } = useListStories(queryParams);

  return (
    <div className="container mx-auto px-4 py-12 max-w-6xl">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-serif font-bold mb-2">Story Library</h1>
          <p className="text-muted-foreground">All your magical adventures in one place.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <Button 
            variant={filterFavorite ? "default" : "outline"} 
            onClick={() => setFilterFavorite(!filterFavorite)}
            className="rounded-full gap-2 bg-background/50 backdrop-blur"
          >
            <Star className={cn("w-4 h-4", filterFavorite ? "fill-white" : "")} /> 
            Favorites
          </Button>
          <Select value={universeFilter} onValueChange={setUniverseFilter}>
            <SelectTrigger className="w-[160px] rounded-full bg-background/50 backdrop-blur">
              <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
              <SelectValue placeholder="All Universes" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Universes</SelectItem>
              <SelectItem value="adventure">Adventure</SelectItem>
              <SelectItem value="princess">Princess</SelectItem>
              <SelectItem value="hindu-mythology">Mythology</SelectItem>
              <SelectItem value="bible">Bible</SelectItem>
              <SelectItem value="moral-educational">Educational</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="flex-1 flex items-center justify-center min-h-[40vh]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : !stories || stories.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center border rounded-3xl bg-white/5 border-white/10 backdrop-blur-sm">
          <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center mb-6">
            <BookOpen className="w-10 h-10 text-primary" />
          </div>
          <h3 className="text-2xl font-serif font-bold mb-2">No stories found</h3>
          <p className="text-muted-foreground max-w-md mb-8">
            {filterFavorite || universeFilter !== "all" 
              ? "Try adjusting your filters to see more stories." 
              : "Your library is empty. Let's create your first magical adventure!"}
          </p>
          <Link href="/create">
            <Button size="lg" className="rounded-full gap-2">
              <Sparkles className="w-4 h-4" /> Create Story
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {stories.map((story, i) => (
            <motion.div
              key={story.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
            >
              <StoryCard story={story} />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

function StoryCard({ story }: { story: any }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const toggleFavMutation = useToggleFavorite({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListStoriesQueryKey() });
      }
    }
  });

  const deleteMutation = useDeleteStory({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListStoriesQueryKey() });
        toast({ title: "Story deleted" });
      }
    }
  });

  return (
    <div className="group relative rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm overflow-hidden flex flex-col h-full hover:border-primary/50 transition-colors">
      <Link href={`/story/${story.id}`} className="absolute inset-0 z-10" />
      
      <div className="relative aspect-[4/3] bg-muted w-full overflow-hidden">
        {story.illustrationUrl ? (
          <img src={story.illustrationUrl} alt={story.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-accent/20">
            <BookOpen className="w-12 h-12 text-primary/40" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
        
        <div className="absolute top-3 right-3 z-20 flex gap-2">
          <Button 
            size="icon" 
            variant="ghost" 
            className={cn("h-8 w-8 rounded-full bg-black/40 backdrop-blur border border-white/10", story.isFavorite ? "text-yellow-400" : "text-white/70 hover:text-white")}
            onClick={(e) => { e.preventDefault(); toggleFavMutation.mutate({ id: story.id }); }}
          >
            <Star className={cn("w-4 h-4", story.isFavorite ? "fill-yellow-400" : "")} />
          </Button>
          <Button 
            size="icon" 
            variant="ghost" 
            className="h-8 w-8 rounded-full bg-black/40 backdrop-blur border border-white/10 text-white/70 hover:text-destructive hover:bg-destructive/20 opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={(e) => { e.preventDefault(); deleteMutation.mutate({ id: story.id }); }}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
      
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-primary px-2 py-0.5 rounded-full bg-primary/10 border border-primary/20">
            {story.universe}
          </span>
          <span className="text-xs text-muted-foreground">{new Date(story.createdAt).toLocaleDateString()}</span>
        </div>
        <h3 className="font-serif font-bold text-lg mb-2 line-clamp-2 group-hover:text-primary transition-colors">{story.title}</h3>
        <div className="mt-auto pt-4 flex items-center gap-2 text-sm text-muted-foreground">
          <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-xs">P</div>
          Profile {story.profileId}
        </div>
      </div>
    </div>
  );
}
