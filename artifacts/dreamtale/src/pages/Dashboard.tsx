import React from "react";
import { Link } from "wouter";
import { useGetDashboardSummary, useGetUniverseStats, useGetRecentStories } from "@workspace/api-client-react";
import { BookOpen, Star, Calendar, Loader2, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { cn } from "@/lib/utils";

export function Dashboard() {
  const { data: summary, isLoading: loadingSummary } = useGetDashboardSummary();
  const { data: stats, isLoading: loadingStats } = useGetUniverseStats();
  const { data: recentStories, isLoading: loadingStories } = useGetRecentStories();

  if (loadingSummary || loadingStats || loadingStories) {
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
          <h1 className="text-3xl md:text-4xl font-serif font-bold mb-2">Parent Dashboard</h1>
          <p className="text-muted-foreground">Overview of your magical storytelling journey.</p>
        </div>
        <Link href="/create" className="hidden md:flex h-10 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-white transition-colors hover:bg-primary/90">
          Create New Story
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-4 mb-10">
        <StatCard 
          title="Total Stories" 
          value={summary?.totalStories || 0} 
          icon={<BookOpen className="w-5 h-5 text-blue-400" />} 
          className="bg-blue-950/20 border-blue-500/20"
        />
        <StatCard 
          title="Favorites" 
          value={summary?.totalFavorites || 0} 
          icon={<Star className="w-5 h-5 text-yellow-400" />} 
          className="bg-yellow-950/20 border-yellow-500/20"
        />
        <StatCard 
          title="This Week" 
          value={summary?.storiesThisWeek || 0} 
          icon={<Calendar className="w-5 h-5 text-emerald-400" />} 
          className="bg-emerald-950/20 border-emerald-500/20"
        />
        <StatCard 
          title="Profiles" 
          value={summary?.totalProfiles || 0} 
          icon={<Sparkles className="w-5 h-5 text-purple-400" />} 
          className="bg-purple-950/20 border-purple-500/20"
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 bg-white/5 border-white/10 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="font-serif">Universe Exploration</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="label" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
                  <Tooltip 
                    cursor={{ fill: 'rgba(255,255,255,0.05)' }} 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                  />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {(stats || []).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={`hsl(var(--primary))`} style={{ opacity: 0.8 + (index * 0.05) }} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/5 border-white/10 backdrop-blur-sm flex flex-col">
          <CardHeader>
            <CardTitle className="font-serif flex justify-between items-center">
              Recent Tales
              <Link href="/stories" className="text-sm font-sans text-primary hover:underline font-normal">View all</Link>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col gap-4">
            {(!recentStories || recentStories.length === 0) ? (
              <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground text-sm p-4 text-center">
                <BookOpen className="w-10 h-10 mb-2 opacity-20" />
                <p>No stories yet. Time to create your first adventure!</p>
              </div>
            ) : (
              recentStories.slice(0, 4).map(story => (
                <Link key={story.id} href={`/story/${story.id}`} className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 transition-colors border border-transparent hover:border-white/10">
                  <div className="w-12 h-12 rounded bg-white/10 flex-shrink-0 overflow-hidden relative">
                    {story.illustrationUrl ? (
                      <img src={story.illustrationUrl} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-primary/20">
                        <BookOpen className="w-5 h-5 text-primary" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{story.title}</p>
                    <p className="text-xs text-muted-foreground capitalize">{story.universe} • {new Date(story.createdAt).toLocaleDateString()}</p>
                  </div>
                </Link>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, className }: { title: string, value: number, icon: React.ReactNode, className?: string }) {
  return (
    <div className={cn("p-6 rounded-2xl border backdrop-blur-sm flex items-start gap-4", className)}>
      <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center shadow-inner">
        {icon}
      </div>
      <div>
        <p className="text-sm font-medium text-muted-foreground mb-1">{title}</p>
        <p className="text-3xl font-bold font-serif">{value}</p>
      </div>
    </div>
  );
}
