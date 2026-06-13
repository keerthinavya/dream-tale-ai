import React from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Shell } from "@/components/layout/Shell";
import { LandingPage } from "@/pages/LandingPage";
import { Dashboard } from "@/pages/Dashboard";
import { Profiles } from "@/pages/Profiles";
import { CreateStory } from "@/pages/CreateStory";
import { StoryLibrary } from "@/pages/StoryLibrary";
import { StoryReader } from "@/pages/StoryReader";
import { PublicStoryPage } from "@/pages/PublicStoryPage";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/share/:id" component={PublicStoryPage} />
      <Route path="/story/:id" component={StoryReader} />
      <Route path="/:rest*">
        <Shell>
          <Switch>
            <Route path="/dashboard" component={Dashboard} />
            <Route path="/profiles" component={Profiles} />
            <Route path="/create" component={CreateStory} />
            <Route path="/stories" component={StoryLibrary} />
            <Route component={NotFound} />
          </Switch>
        </Shell>
      </Route>
    </Switch>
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
