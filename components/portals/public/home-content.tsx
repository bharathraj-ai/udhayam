"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ArrowRightIcon, ZapIcon, UsersIcon, TrophyIcon, CalendarIcon } from "@/lib/svg-icons"
import type { PublicPage } from "@/app/public/page"
import { useAuth } from "@/contexts/AuthContext"
import { useEventData } from "@/contexts/EventDataContext"
import { Calendar, MapPin, ArrowRight, Star, Sparkles, TrendingUp } from "lucide-react"

interface HomeContentProps {
   onNavigate?: (page: PublicPage) => void
}

export function HomeContent({ onNavigate }: HomeContentProps) {
   const { user } = useAuth()
   const { events, loading } = useEventData()

   // Get featured events (randomize or pick first 3 for now)
   const featuredEvents = events.slice(0, 3)

   const stats = [
      { label: "Total Events", value: "50+", icon: Sparkles },
      { label: "Participants", value: "2000+", icon: UsersIcon },
      { label: "Prize Pool", value: "₹5 Lakhs+", icon: TrophyIcon },
      { label: "Colleges", value: "50+", icon: TrendingUp },
   ]

   return (
      <div className="flex flex-col min-h-screen">
         {/* Hero Section */}
         <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden pt-20">
            {/* Background Elements */}
            <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-blue-950/20 -z-10" />
            <div className="absolute top-0 right-0 w-1/2 h-1/2 bg-blue-500/10 blur-[120px] rounded-full -z-10" />
            <div className="absolute bottom-0 left-0 w-1/3 h-1/3 bg-purple-500/10 blur-[100px] rounded-full -z-10" />

            <div className="container px-4 md:px-6 relative z-10">
               <div className="grid lg:grid-cols-2 gap-12 items-center">
                  <div className="space-y-8 text-center lg:text-left">
                     <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-600 text-sm font-medium animate-in fade-in slide-in-from-bottom-4 duration-1000">
                        <span className="relative flex h-2 w-2">
                           <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                           <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                        </span>
                        Registration Open for 2025
                     </div>

                     <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-foreground bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-100">
                        Unleash Your <br />
                        <span className="text-blue-600">Potential</span>
                     </h1>

                     <p className="text-xl text-muted-foreground max-w-xl mx-auto lg:mx-0 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
                        Join India's premier inter-college fest. Compete, connect, and celebrate with over 50+ events across technical, cultural, and sports domains.
                     </p>

                     <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300">
                        {!user ? (
                           <Link href="/public/auth/login">
                              <Button size="lg" className="h-12 px-8 text-lg bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-600/20 w-full sm:w-auto">
                                 Get Started <ArrowRight className="ml-2 h-5 w-5" />
                              </Button>
                           </Link>
                        ) : (
                           <Button size="lg" className="h-12 px-8 text-lg bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-600/20 w-full sm:w-auto" onClick={() => onNavigate?.("events")}>
                              Explore Events <ArrowRight className="ml-2 h-5 w-5" />
                           </Button>
                        )}
                        <Button size="lg" variant="outline" className="h-12 px-8 text-lg w-full sm:w-auto" onClick={() => onNavigate?.("about")}>
                           Learn More
                        </Button>
                     </div>

                     {/* Quick Stats */}
                     <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-8 border-t border-border/50 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-500">
                        {stats.map((stat, i) => (
                           <div key={i} className="text-center lg:text-left">
                              <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                              <p className="text-sm text-muted-foreground">{stat.label}</p>
                           </div>
                        ))}
                     </div>
                  </div>

                  {/* Hero Image / Visual */}
                  <div className="relative animate-in fade-in zoom-in duration-1000 delay-300 hidden lg:block">
                     <div className="relative aspect-square max-w-md mx-auto">
                        <div className="relative h-full w-full rounded-[2rem] overflow-hidden border border-white/10 shadow-2xl bg-muted">
                           <img
                              src="/images/public/hero-new.png"
                              alt="Udhayam Experience"
                              className="w-full h-full object-cover"
                           />
                        </div>
                     </div>
                  </div>
               </div>
            </div>

            {/* Scroll Indicator */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce hidden md:block text-muted-foreground">
               <div className="w-6 h-10 border-2 border-current rounded-full flex justify-center pt-2">
                  <div className="w-1 h-2 bg-current rounded-full"></div>
               </div>
            </div>
         </section>

         {/* Featured Events Section */}
         <section className="py-24 bg-muted/30">
            <div className="container px-4 md:px-6">
               <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
                  <div className="space-y-2">
                     <h2 className="text-3xl md:text-4xl font-bold">Featured Events</h2>
                     <p className="text-muted-foreground text-lg">Don't miss out on these highlights</p>
                  </div>
                  <Button variant="ghost" className="text-blue-600 gap-2" onClick={() => onNavigate?.("events")}>
                     View All Events <ArrowRight className="h-4 w-4" />
                  </Button>
               </div>

               <div className="grid md:grid-cols-3 gap-8">
                  {loading ? (
                     // Skeleton loading
                     [1, 2, 3].map((i) => (
                        <div key={i} className="h-[400px] bg-muted animate-pulse rounded-2xl" />
                     ))
                  ) : (
                     featuredEvents.map((event) => (
                        <Link key={event.id} href={`/public/events/${event.id}`} className="group">
                           <div className="relative h-full bg-background rounded-2xl overflow-hidden border border-border hover:shadow-xl transition-all duration-300">
                              <div className="aspect-[4/3] overflow-hidden">
                                 <img
                                    src={event.image || event.heroImage || "https://res.cloudinary.com/dicccbpll/image/upload/v1765427923/udhayam/images/public/placeholder.svg"}
                                    alt={event.name}
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                 />
                              </div>
                              <div className="p-6 space-y-4">
                                 <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-600">
                                    <span className="px-2 py-1 bg-blue-50 rounded-md">{event.category}</span>
                                 </div>
                                 <h3 className="text-xl font-bold group-hover:text-blue-600 transition-colors line-clamp-1">{event.name}</h3>
                                 <p className="text-muted-foreground text-sm line-clamp-2">{event.description}</p>

                                 <div className="pt-4 border-t flex items-center justify-between text-sm text-muted-foreground">
                                    <div className="flex items-center gap-1">
                                       <Calendar className="h-4 w-4" />
                                       {event.date}
                                    </div>
                                    <div className="flex items-center gap-1">
                                       <MapPin className="h-4 w-4" />
                                       <span className="line-clamp-1 max-w-[100px]">{event.location}</span>
                                    </div>
                                 </div>
                              </div>
                           </div>
                        </Link>
                     ))
                  )}
               </div>
            </div>
         </section>

         {/* CTA Section */}
         {!user && (
            <section className="py-24 relative overflow-hidden">
               <div className="absolute inset-0 bg-blue-600 -z-20"></div>
               <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 -z-10"></div>
               <div className="container px-4 text-center">
                  <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">Ready to make your mark?</h2>
                  <p className="text-blue-100 text-xl max-w-2xl mx-auto mb-10">Join thousands of students in the most awaited fest of the year. Register now to participate.</p>
                  <Link href="/public/auth/login">
                     <Button size="lg" className="h-14 px-8 text-lg bg-white text-blue-600 hover:bg-blue-50">
                        Create Account <ArrowRight className="ml-2 h-5 w-5" />
                     </Button>
                  </Link>
               </div>
            </section>
         )}
      </div>
   )
}

