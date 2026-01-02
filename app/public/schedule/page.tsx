"use client";

import { Suspense } from "react";
import Navbar from "@/components/home-page-ui/Navbar";
import MagicalCursor from "@/components/home-page-ui/MagicalCursor";
import AnimatedStars from "@/components/home-page-ui/AnimatedStars";
import Footer from "@/components/home-page-ui/Footer";
import { useEffect } from "react";
import { useLoading } from "@/contexts/LoadingContext";
import "../imported-home/home-globals.css";

export default function SchedulePage() {
    const { setIsLoading } = useLoading();

    useEffect(() => {
        setIsLoading(false);
    }, [setIsLoading]);

    return (
        <div className="magical-bg antialiased min-h-screen flex flex-col">
            <AnimatedStars />
            <MagicalCursor />
            <Navbar />
            <main className="relative z-10 flex-1 pt-20 flex items-center justify-center">
                <div className="text-center p-8 backdrop-blur-sm bg-black/30 rounded-xl border border-[#c9a227]/30">
                    <h1 className="text-4xl font-bold text-[#c9a227] mb-4">Event Schedule</h1>
                    <p className="text-[#d4c5a9]">Detailed schedule coming soon.</p>
                </div>
            </main>
            <div className="relative z-10">
                <Footer />
            </div>
        </div>
    );
}
