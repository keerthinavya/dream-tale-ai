import React, { useState } from "react";
import { useLocation } from "wouter";
import { useListProfiles, useCreateProfile, useCreateStory, getListProfilesQueryKey } from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, ChevronLeft, Sparkles, Wand2, Loader2, BookOpen, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const UNIVERSES = [
  { id: "adventure", name: "Adventure", image: "/images/universe-adventure.png", desc: "Magical forests, hidden treasures, and brave quests." },
  { id: "princess", name: "Princess", image: "/images/universe-princess.png", desc: "Enchanted castles, royal balls, and fairy tale magic." },
  { id: "hindu-mythology", name: "Hindu Mythology", image: "/images/universe-hindu.png", desc: "Ancient epics, gods, and magical floating temples." },
  { id: "bible", name: "Bible", image: "/images/universe-bible.png", desc: "Timeless stories, miracles, and historical wonders." },
  { id: "moral-educational", name: "Educational", image: "/images/universe-moral.png", desc: "Learning journeys with valuable life lessons." }
];

export function CreateStory() {
  const [location, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: profiles, isLoading: loadingProfiles } = useListProfiles();
  
  const [step, setStep] = useState(1);
  const [selectedProfileId, setSelectedProfileId] = useState<number | null>(null);
  
  // New profile state if creating on the fly
  const [newProfile, setNewProfile] = useState({ name: "", age: "5", readingLevel: "beginner" as any, language: "en" });
  const [isCreatingProfile, setIsCreatingProfile] = useState(false);

  const [storyConfig, setStoryConfig] = useState({
    universe: "" as any,
    genre: "fantasy",
    mood: "exciting" as any,
    storyStyle: "adventure" as any,
    wordLength: "medium" as any,
    creativity: 0.7,
    characterName: "",
    moralLesson: ""
  });

  const createProfileMutation = useCreateProfile();
  const createStoryMutation = useCreateStory({
    mutation: {
      onSuccess: (story) => {
        toast({ title: "Story generated magically!" });
        setLocation(`/story/${story.id}`);
      },
      onError: () => {
        toast({ title: "Failed to weave the magic. Try again.", variant: "destructive" });
      }
    }
  });

  const handleNext = async () => {
    if (step === 1) {
      if (!selectedProfileId && !isCreatingProfile) {
        toast({ title: "Please select or create a profile", variant: "destructive" });
        return;
      }
      if (isCreatingProfile) {
        if (!newProfile.name || !newProfile.age) {
          toast({ title: "Please fill out all profile fields", variant: "destructive" });
          return;
        }
        try {
          const profile = await createProfileMutation.mutateAsync({
            data: {
              name: newProfile.name,
              age: parseInt(newProfile.age, 10),
              readingLevel: newProfile.readingLevel,
              language: newProfile.language
            }
          });
          queryClient.invalidateQueries({ queryKey: getListProfilesQueryKey() });
          setSelectedProfileId(profile.id);
          setIsCreatingProfile(false);
        } catch (e) {
          toast({ title: "Failed to create profile", variant: "destructive" });
          return;
        }
      }
      setStep(2);
    } else if (step === 2) {
      if (!storyConfig.universe) {
        toast({ title: "Please select a universe", variant: "destructive" });
        return;
      }
      setStep(3);
    } else if (step === 3) {
      if (!selectedProfileId) return;
      createStoryMutation.mutate({
        data: {
          profileId: selectedProfileId,
          universe: storyConfig.universe,
          genre: storyConfig.genre,
          mood: storyConfig.mood,
          storyStyle: storyConfig.storyStyle,
          wordLength: storyConfig.wordLength,
          creativity: storyConfig.creativity,
          characterName: storyConfig.characterName || undefined,
          moralLesson: storyConfig.moralLesson || undefined
        }
      });
      setStep(4);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl min-h-[calc(100vh-5rem)] flex flex-col">
      {step < 4 && (
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-3xl font-serif font-bold flex items-center gap-3">
              <Wand2 className="w-8 h-8 text-primary" />
              Story Creator
            </h1>
            <div className="text-sm font-medium text-muted-foreground">Step {step} of 3</div>
          </div>
          <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
            <div 
              className="bg-gradient-to-r from-primary to-accent h-full transition-all duration-500 ease-out"
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>
        </div>
      )}

      <div className="flex-1 relative flex flex-col justify-center">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="text-center mb-8">
                <h2 className="text-2xl font-serif font-bold mb-2">Who is the hero of this story?</h2>
                <p className="text-muted-foreground">Select a child profile or create a new one.</p>
              </div>

              {loadingProfiles ? (
                <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
              ) : (
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-4 border-r border-white/10 pr-8">
                    <h3 className="font-medium text-lg">Existing Profiles</h3>
                    {!profiles || profiles.length === 0 ? (
                      <p className="text-muted-foreground text-sm">No profiles found.</p>
                    ) : (
                      <div className="space-y-2">
                        {profiles.map(p => (
                          <div 
                            key={p.id}
                            onClick={() => { setSelectedProfileId(p.id); setIsCreatingProfile(false); }}
                            className={cn(
                              "p-4 rounded-xl border cursor-pointer transition-all flex items-center justify-between",
                              selectedProfileId === p.id && !isCreatingProfile 
                                ? "border-primary bg-primary/10 shadow-[0_0_15px_rgba(168,85,247,0.2)]" 
                                : "border-white/10 bg-white/5 hover:bg-white/10"
                            )}
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                                <span className="font-bold text-primary">{p.name.charAt(0)}</span>
                              </div>
                              <div>
                                <p className="font-medium">{p.name}</p>
                                <p className="text-xs text-muted-foreground">Age {p.age} • {p.readingLevel}</p>
                              </div>
                            </div>
                            {selectedProfileId === p.id && !isCreatingProfile && <Star className="w-5 h-5 text-primary fill-primary" />}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-4">
                    <div 
                      className="flex items-center gap-2 mb-4 cursor-pointer"
                      onClick={() => { setIsCreatingProfile(true); setSelectedProfileId(null); }}
                    >
                      <div className={cn(
                        "w-5 h-5 rounded-full border flex items-center justify-center transition-colors",
                        isCreatingProfile ? "border-primary bg-primary" : "border-muted-foreground"
                      )}>
                        {isCreatingProfile && <div className="w-2 h-2 rounded-full bg-white" />}
                      </div>
                      <h3 className="font-medium text-lg">Create New Profile</h3>
                    </div>

                    <div className={cn("space-y-4 transition-opacity", !isCreatingProfile && "opacity-50 pointer-events-none")}>
                      <div className="space-y-2">
                        <Label>Name</Label>
                        <Input value={newProfile.name} onChange={e => setNewProfile(p => ({ ...p, name: e.target.value }))} className="bg-background/50" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Age</Label>
                          <Input type="number" min="3" max="12" value={newProfile.age} onChange={e => setNewProfile(p => ({ ...p, age: e.target.value }))} className="bg-background/50" />
                        </div>
                        <div className="space-y-2">
                          <Label>Level</Label>
                          <Select value={newProfile.readingLevel} onValueChange={(v: any) => setNewProfile(p => ({ ...p, readingLevel: v }))}>
                            <SelectTrigger className="bg-background/50"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="beginner">Beginner</SelectItem>
                              <SelectItem value="intermediate">Intermediate</SelectItem>
                              <SelectItem value="advanced">Advanced</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="text-center mb-8">
                <h2 className="text-2xl font-serif font-bold mb-2">Choose a Universe</h2>
                <p className="text-muted-foreground">Where will this adventure take place?</p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {UNIVERSES.map(u => (
                  <div 
                    key={u.id}
                    onClick={() => setStoryConfig(s => ({ ...s, universe: u.id }))}
                    className={cn(
                      "relative rounded-2xl overflow-hidden cursor-pointer group aspect-[4/5] border-2 transition-all",
                      storyConfig.universe === u.id 
                        ? "border-primary shadow-[0_0_20px_rgba(168,85,247,0.4)] scale-[1.02]" 
                        : "border-transparent hover:border-white/20"
                    )}
                  >
                    <img src={u.image} alt={u.name} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <h3 className="font-serif font-bold text-lg text-white mb-1">{u.name}</h3>
                      <p className="text-xs text-white/70 line-clamp-2 leading-relaxed">{u.desc}</p>
                    </div>
                    {storyConfig.universe === u.id && (
                      <div className="absolute top-3 right-3 w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                        <Sparkles className="w-3 h-3 text-white" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-2xl mx-auto w-full space-y-8"
            >
              <div className="text-center mb-8">
                <h2 className="text-2xl font-serif font-bold mb-2">Shape the Tale</h2>
                <p className="text-muted-foreground">Fine-tune the magic of your story.</p>
              </div>

              <div className="space-y-6 bg-white/5 p-6 md:p-8 rounded-3xl border border-white/10 backdrop-blur-md">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label>Mood</Label>
                    <Select value={storyConfig.mood} onValueChange={(v: any) => setStoryConfig(s => ({ ...s, mood: v }))}>
                      <SelectTrigger className="bg-background/50"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="peaceful">Peaceful</SelectItem>
                        <SelectItem value="funny">Funny</SelectItem>
                        <SelectItem value="exciting">Exciting</SelectItem>
                        <SelectItem value="educational">Educational</SelectItem>
                        <SelectItem value="emotional">Emotional</SelectItem>
                        <SelectItem value="inspirational">Inspirational</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Story Style</Label>
                    <Select value={storyConfig.storyStyle} onValueChange={(v: any) => setStoryConfig(s => ({ ...s, storyStyle: v }))}>
                      <SelectTrigger className="bg-background/50"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="rhyming-bedtime">Rhyming Bedtime</SelectItem>
                        <SelectItem value="fairy-tale">Fairy Tale</SelectItem>
                        <SelectItem value="adventure">Adventure</SelectItem>
                        <SelectItem value="comedy">Comedy</SelectItem>
                        <SelectItem value="educational-journey">Educational Journey</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="flex justify-between">
                    <span>Creativity</span>
                    <span className="text-muted-foreground">{storyConfig.creativity}</span>
                  </Label>
                  <Slider 
                    value={[storyConfig.creativity]} 
                    min={0.1} max={0.9} step={0.1}
                    onValueChange={(v) => setStoryConfig(s => ({ ...s, creativity: v[0] }))}
                  />
                  <p className="text-xs text-muted-foreground flex justify-between">
                    <span>Predictable</span>
                    <span>Wild</span>
                  </p>
                </div>

                <div className="space-y-2">
                  <Label>Main Character Name (Optional)</Label>
                  <Input 
                    value={storyConfig.characterName} 
                    onChange={e => setStoryConfig(s => ({ ...s, characterName: e.target.value }))} 
                    placeholder="Defaults to child's name"
                    className="bg-background/50"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Moral Lesson (Optional)</Label>
                  <Input 
                    value={storyConfig.moralLesson} 
                    onChange={e => setStoryConfig(s => ({ ...s, moralLesson: e.target.value }))} 
                    placeholder="e.g. Sharing is caring"
                    className="bg-background/50"
                  />
                </div>
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center py-20 text-center"
            >
              <div className="relative w-32 h-32 mb-8">
                <div className="absolute inset-0 rounded-full bg-primary/20 animate-ping" />
                <div className="absolute inset-2 rounded-full bg-primary/40 animate-pulse" />
                <div className="absolute inset-4 rounded-full bg-gradient-to-tr from-primary to-accent flex items-center justify-center shadow-[0_0_30px_rgba(168,85,247,0.6)]">
                  <Wand2 className="w-10 h-10 text-white animate-bounce" />
                </div>
              </div>
              <h2 className="text-3xl font-serif font-bold mb-4">Weaving the Magic...</h2>
              <p className="text-muted-foreground text-lg max-w-md mx-auto">
                Consulting the stars, gathering fairy dust, and writing a story just for you. This might take a moment.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {step < 4 && (
        <div className="mt-8 flex justify-between pt-6 border-t border-white/10">
          <Button 
            variant="ghost" 
            onClick={() => setStep(s => s - 1)} 
            disabled={step === 1 || createProfileMutation.isPending}
          >
            <ChevronLeft className="w-4 h-4 mr-2" /> Back
          </Button>
          <Button 
            onClick={handleNext} 
            className="rounded-full px-8 gap-2"
            disabled={createProfileMutation.isPending}
          >
            {step === 3 ? "Generate Story" : "Next"} 
            {step === 3 ? <Sparkles className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </Button>
        </div>
      )}
    </div>
  );
}
