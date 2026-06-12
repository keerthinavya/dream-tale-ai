import React from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Sparkles, BookOpen, Star, Heart, Shield, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <div className="absolute top-0 left-0 w-full h-[80vh] bg-[url('/images/hero-bg.png')] bg-cover bg-center opacity-40 mix-blend-screen mask-image-gradient pointer-events-none" />
      
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 px-4 flex flex-col items-center justify-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="max-w-4xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 backdrop-blur-md text-accent mb-8 shadow-[0_0_15px_rgba(232,121,249,0.3)]">
            <Sparkles className="w-4 h-4" />
            <span className="text-sm font-medium">Magical AI Storytelling</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-serif font-bold tracking-tight mb-6 leading-tight">
            Every child deserves a story where they become the <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">hero</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-2xl mx-auto leading-relaxed">
            Turn bedtime into an enchanting ritual with personalized digital storybooks crafted instantly for your child's imagination.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/create">
              <Button size="lg" className="rounded-full h-14 px-8 text-lg bg-white text-background hover:bg-white/90 gap-2 w-full sm:w-auto shadow-[0_0_30px_rgba(255,255,255,0.3)] hover:shadow-[0_0_40px_rgba(255,255,255,0.5)] transition-all">
                Start the Adventure <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
            <Link href="/stories">
              <Button size="lg" variant="outline" className="rounded-full h-14 px-8 text-lg border-white/20 bg-white/5 hover:bg-white/10 backdrop-blur-md w-full sm:w-auto">
                Explore Library
              </Button>
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-4 bg-background/50 backdrop-blur-xl relative z-10 border-y border-white/5">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-serif font-bold mb-4">Wonders Await</h2>
            <p className="text-muted-foreground text-lg">Designed for young minds, loved by parents.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<Star className="w-8 h-8 text-primary" />}
              title="Endless Universes"
              description="From glowing magical forests to deep space adventures, choose the perfect setting for your child's tale."
            />
            <FeatureCard 
              icon={<Heart className="w-8 h-8 text-accent" />}
              title="Personalized Magic"
              description="Your child's name, age, and reading level seamlessly woven into an unforgettable narrative."
            />
            <FeatureCard 
              icon={<Shield className="w-8 h-8 text-emerald-400" />}
              title="Safe & Educational"
              description="Carefully crafted stories that inspire creativity while maintaining a wholesome, safe environment."
            />
          </div>
        </div>
      </section>

      {/* Universes Preview */}
      <section className="py-24 px-4 relative z-10">
        <div className="container mx-auto max-w-6xl">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl md:text-5xl font-serif font-bold mb-4">Five Magical Realms</h2>
              <p className="text-muted-foreground text-lg">Beautifully illustrated worlds to explore.</p>
            </div>
            <Link href="/create">
              <Button variant="ghost" className="hidden md:flex gap-2">
                See all <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            <UniverseCard name="Adventure" image="/images/universe-adventure.png" />
            <UniverseCard name="Princess" image="/images/universe-princess.png" />
            <UniverseCard name="Mythology" image="/images/universe-hindu.png" />
            <UniverseCard name="Bible" image="/images/universe-bible.png" />
            <UniverseCard name="Educational" image="/images/universe-moral.png" className="hidden lg:block" />
          </div>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="mt-auto py-12 border-t border-white/10 bg-background relative z-10">
        <div className="container mx-auto px-4 max-w-6xl flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-primary" />
            <span className="font-serif font-bold text-xl">DreamTale AI</span>
          </div>
          <p className="text-muted-foreground text-sm">
            &copy; {new Date().getFullYear()} DreamTale AI. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className="p-8 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-sm flex flex-col items-center text-center"
    >
      <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center mb-6 shadow-inner">
        {icon}
      </div>
      <h3 className="text-xl font-bold mb-3">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">{description}</p>
    </motion.div>
  );
}

function UniverseCard({ name, image, className }: { name: string, image: string, className?: string }) {
  return (
    <div className={cn("relative group overflow-hidden rounded-2xl aspect-[4/5]", className)}>
      <img src={image} alt={name} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
      <div className="absolute bottom-4 left-4 right-4">
        <h4 className="text-white font-serif font-bold text-lg">{name}</h4>
      </div>
    </div>
  );
}
