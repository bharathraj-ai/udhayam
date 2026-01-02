"use client";

import { Suspense } from "react";
import HomeContent from "@/components/home-page-ui/HomeContent";
import { LoadingProvider } from "@/contexts/LoadingContext";
import Navbar from "@/components/home-page-ui/Navbar";
import MagicalCursor from "@/components/home-page-ui/MagicalCursor";
import AnimatedStars from "@/components/home-page-ui/AnimatedStars";
import "./imported-home/home-globals.css"; // Adjusted import path

import { useSearchParams } from "next/navigation";

function HomePageContent() {
  const searchParams = useSearchParams();
  const skipIntro = searchParams.get("skipIntro") === "true";

  return (
    <div className="magical-bg antialiased min-h-screen">
      <LoadingProvider initialLoading={!skipIntro}>
        <AnimatedStars />
        <MagicalCursor />
        <Navbar />
        <main className="relative z-10">
          <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-white">Loading...</div>}>
            <HomeContent />
          </Suspense>
        </main>
      </LoadingProvider>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-white">Loading...</div>}>
      <HomePageContent />
    </Suspense>
  );
}
