import React, { useState } from "react";
import { useListProfiles, useCreateProfile, useDeleteProfile, getListProfilesQueryKey } from "@workspace/api-client-react";
import { Plus, User, Trash2, Loader2, Baby } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export function Profiles() {
  const { data: profiles, isLoading } = useListProfiles();
  const [isOpen, setIsOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-6xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl md:text-4xl font-serif font-bold mb-2">Child Profiles</h1>
          <p className="text-muted-foreground">Manage reading profiles for your children.</p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-full gap-2 px-6">
              <Plus className="w-4 h-4" /> Add Profile
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border/50">
            <DialogHeader>
              <DialogTitle className="font-serif text-2xl">Create New Profile</DialogTitle>
            </DialogHeader>
            <CreateProfileForm onSuccess={() => setIsOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      {!profiles || profiles.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 text-center border rounded-2xl bg-white/5 border-white/10 backdrop-blur-sm">
          <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center mb-6">
            <Baby className="w-10 h-10 text-primary" />
          </div>
          <h3 className="text-2xl font-serif font-bold mb-2">No Profiles Yet</h3>
          <p className="text-muted-foreground max-w-md mb-8">Create a profile for your child to start generating personalized stories tailored to their age and reading level.</p>
          <Button onClick={() => setIsOpen(true)} size="lg" className="rounded-full">
            Create First Profile
          </Button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {profiles.map(profile => (
            <ProfileCard key={profile.id} profile={profile} />
          ))}
        </div>
      )}
    </div>
  );
}

function CreateProfileForm({ onSuccess }: { onSuccess: () => void }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const createMutation = useCreateProfile({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListProfilesQueryKey() });
        toast({ title: "Profile created successfully!" });
        onSuccess();
      },
      onError: () => {
        toast({ title: "Failed to create profile", variant: "destructive" });
      }
    }
  });

  const [formData, setFormData] = useState({
    name: "",
    age: "5",
    readingLevel: "beginner" as const,
    language: "en"
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      data: {
        name: formData.name,
        age: parseInt(formData.age, 10),
        readingLevel: formData.readingLevel,
        language: formData.language
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Child's Name</Label>
        <Input 
          id="name" 
          value={formData.name} 
          onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
          required 
          className="bg-background/50"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="age">Age (3-12)</Label>
        <Input 
          id="age" 
          type="number" 
          min="3" max="12" 
          value={formData.age} 
          onChange={e => setFormData(p => ({ ...p, age: e.target.value }))}
          required 
          className="bg-background/50"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="readingLevel">Reading Level</Label>
        <Select 
          value={formData.readingLevel} 
          onValueChange={(val: any) => setFormData(p => ({ ...p, readingLevel: val }))}
        >
          <SelectTrigger id="readingLevel" className="bg-background/50">
            <SelectValue placeholder="Select level" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="beginner">Beginner (Read to me)</SelectItem>
            <SelectItem value="intermediate">Intermediate (Read together)</SelectItem>
            <SelectItem value="advanced">Advanced (Read alone)</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <Button type="submit" className="w-full mt-4" disabled={createMutation.isPending}>
        {createMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
        Create Profile
      </Button>
    </form>
  );
}

function ProfileCard({ profile }: { profile: any }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const deleteMutation = useDeleteProfile({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListProfilesQueryKey() });
        toast({ title: "Profile deleted" });
      }
    }
  });

  return (
    <div className="p-6 rounded-2xl border bg-white/5 border-white/10 backdrop-blur-sm relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
          onClick={() => deleteMutation.mutate({ id: profile.id })}
          disabled={deleteMutation.isPending}
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
      <div className="flex items-center gap-4 mb-4">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center border border-white/10">
          <User className="w-8 h-8 text-primary" />
        </div>
        <div>
          <h3 className="text-xl font-bold font-serif">{profile.name}</h3>
          <p className="text-sm text-muted-foreground">Age {profile.age}</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 text-sm">
        <div className="bg-background/50 px-3 py-2 rounded-lg border border-white/5">
          <span className="text-muted-foreground block text-xs mb-1">Reading Level</span>
          <span className="capitalize font-medium">{profile.readingLevel}</span>
        </div>
        <div className="bg-background/50 px-3 py-2 rounded-lg border border-white/5">
          <span className="text-muted-foreground block text-xs mb-1">Language</span>
          <span className="uppercase font-medium">{profile.language}</span>
        </div>
      </div>
    </div>
  );
}
