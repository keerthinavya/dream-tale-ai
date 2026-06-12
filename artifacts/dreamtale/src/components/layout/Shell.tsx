import React from "react";
import { Link, useLocation } from "wouter";
import { BookOpen, Home, Users, PlusCircle, Sparkles } from "lucide-react";
import { ParticleBackground } from "@/components/ParticleBackground";
import { cn } from "@/lib/utils";

export function Shell({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const isHome = location === "/";

  return (
    <div className="min-h-screen flex flex-col relative text-foreground font-sans">
      <ParticleBackground />
      
      <header className={cn(
        "sticky top-0 z-50 w-full transition-all duration-300",
        isHome ? "bg-transparent" : "bg-background/80 backdrop-blur-md border-b border-white/10"
      )}>
        <div className="container mx-auto px-4 md:px-8 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white shadow-lg shadow-primary/20 group-hover:shadow-primary/40 transition-shadow">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="font-serif font-bold text-2xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
              DreamTale
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            <NavLink href="/dashboard" active={location === "/dashboard"} icon={<Home className="w-4 h-4" />}>Dashboard</NavLink>
            <NavLink href="/stories" active={location.startsWith("/stories") || location.startsWith("/story/")} icon={<BookOpen className="w-4 h-4" />}>Library</NavLink>
            <NavLink href="/profiles" active={location.startsWith("/profiles")} icon={<Users className="w-4 h-4" />}>Profiles</NavLink>
            
            <Link 
              href="/create" 
              className="relative inline-flex h-11 items-center justify-center px-6 py-2 text-sm font-medium text-white transition-all rounded-full overflow-hidden group ml-4"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-primary to-accent group-hover:scale-105 transition-transform duration-300" />
              <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
              <span className="relative flex items-center gap-2">
                <PlusCircle className="w-4 h-4" />
                Create Story
              </span>
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 flex flex-col z-10 relative">
        {children}
      </main>
      
      {!isHome && (
        <footer className="w-full py-8 border-t border-white/10 mt-auto bg-background/50 backdrop-blur">
          <div className="container mx-auto px-4 text-center text-muted-foreground text-sm">
            &copy; {new Date().getFullYear()} DreamTale AI. Magical stories for magical kids.
          </div>
        </footer>
      )}
    </div>
  );
}

function NavLink({ href, active, children, icon }: { href: string, active: boolean, children: React.ReactNode, icon: React.ReactNode }) {
  return (
    <Link 
      href={href} 
      className={cn(
        "flex items-center gap-2 text-sm font-medium transition-colors hover:text-primary",
        active ? "text-primary" : "text-muted-foreground"
      )}
    >
      {icon}
      {children}
    </Link>
  );
}
