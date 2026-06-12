import React from "react";
import { Switch, Route, Router as WouterRouter, Link } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";

const queryClient = new QueryClient();

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between mx-auto px-4">
          <Link href="/" className="flex items-center space-x-2">
            <span className="font-bold text-xl bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">DreamTale AI</span>
          </Link>
          <nav className="flex items-center gap-6 text-sm font-medium">
            <Link href="/dashboard" className="transition-colors hover:text-foreground/80 text-foreground/60">Dashboard</Link>
            <Link href="/stories" className="transition-colors hover:text-foreground/80 text-foreground/60">Library</Link>
            <Link href="/profiles" className="transition-colors hover:text-foreground/80 text-foreground/60">Profiles</Link>
            <Link href="/create" className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50">Create Story</Link>
          </nav>
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}

function LandingPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] text-center px-4 py-20 relative overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-[url('/images/hero-bg.png')] bg-cover bg-center opacity-30 mix-blend-screen mask-image-gradient"></div>
      <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 max-w-4xl">
        Every child deserves a story where they become the <span className="text-primary">hero</span>
      </h1>
      <p className="text-xl text-muted-foreground mb-10 max-w-2xl">
        A magical storytelling universe that turns your child's imagination into enchanting, personalized adventures.
      </p>
      <Link href="/create" className="h-14 px-8 text-lg inline-flex items-center justify-center rounded-full bg-primary font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
        Start the Adventure
      </Link>
    </div>
  );
}

function Dashboard() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h2 className="text-3xl font-bold mb-8">Parent Dashboard</h2>
      <div className="grid gap-4 md:grid-cols-3 mb-8">
        <div className="rounded-xl border bg-card text-card-foreground shadow p-6">
          <div className="text-sm font-medium text-muted-foreground">Total Stories</div>
          <div className="text-2xl font-bold mt-2">12</div>
        </div>
        <div className="rounded-xl border bg-card text-card-foreground shadow p-6">
          <div className="text-sm font-medium text-muted-foreground">Favorites</div>
          <div className="text-2xl font-bold mt-2">5</div>
        </div>
        <div className="rounded-xl border bg-card text-card-foreground shadow p-6">
          <div className="text-sm font-medium text-muted-foreground">Stories this Week</div>
          <div className="text-2xl font-bold mt-2">3</div>
        </div>
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)]">
      <h1 className="text-4xl font-bold mb-4">404 - Not Found</h1>
      <p className="text-muted-foreground mb-8">The page you are looking for does not exist.</p>
      <Link href="/" className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90">Go Home</Link>
    </div>
  );
}

function Router() {
  return (
    <Shell>
      <Switch>
        <Route path="/" component={LandingPage} />
        <Route path="/dashboard" component={Dashboard} />
        <Route path="/stories" component={() => <div className="p-8 text-center">Story Library coming soon</div>} />
        <Route path="/profiles" component={() => <div className="p-8 text-center">Profiles coming soon</div>} />
        <Route path="/create" component={() => <div className="p-8 text-center">Create Story Wizard coming soon</div>} />
        <Route component={NotFound} />
      </Switch>
    </Shell>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="dark">
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
