"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useSearchParams, useRouter } from "next/navigation";
import { useLoading } from "@/contexts/LoadingContext";
import HeroSection from "@/components/home-page-ui/HeroSection";

// Dynamically import LoadingScreen to avoid hydration issues
const LoadingScreen = dynamic(() => import("@/components/home-page-ui/LoadingScreen"), {
    ssr: false,
});

// Lazy load heavy components
const CountdownTimer = dynamic(() => import("@/components/home-page-ui/CountdownTimer"));
const ChiefGuests = dynamic(() => import("@/components/home-page-ui/ChiefGuests"));
const PrizePool = dynamic(() => import("@/components/home-page-ui/PrizePool"));
const PastEvents = dynamic(() => import("@/components/home-page-ui/PastEvents"));
const Footer = dynamic(() => import("@/components/home-page-ui/Footer"));

export default function HomeContent() {
    const { isLoading, setIsLoading, hasPlayedIntro, setHasPlayedIntro } = useLoading();
    const searchParams = useSearchParams();
    const router = useRouter();

    // Track if we should show the loading screen, verify with context immediately
    const [showLoadingScreen, setShowLoadingScreen] = useState(!hasPlayedIntro);

    // Check skipIntro param on client only
    useEffect(() => {
        // Check params
        const skipParam = searchParams?.get("skipIntro");
        const videoPlay = searchParams?.get("videoPlay");

        // Logic
        if (videoPlay === "0") {
            // Force play
            setHasPlayedIntro(false);
            setShowLoadingScreen(true);
            setIsLoading(true);
        } else if (skipParam === "true" || videoPlay) {
            // Force skip (for skipIntro=true OR videoPlay!=0)
            if (!hasPlayedIntro) {
                setHasPlayedIntro(true);
                setIsLoading(false);
                setShowLoadingScreen(false);
            }
        }

        // Cleanup URL if params exist
        if (skipParam || videoPlay) {
            const newParams = new URLSearchParams(searchParams?.toString());
            newParams.delete("skipIntro");
            newParams.delete("videoPlay");

            // Construct new path
            const newPath = newParams.toString()
                ? `?${newParams.toString()}`
                : window.location.pathname;

            router.replace(newPath);
        }
    }, [searchParams, setIsLoading, hasPlayedIntro, setHasPlayedIntro, router]);

    const handleLoadingComplete = () => {
        setHasPlayedIntro(true);
        setIsLoading(false);
        setShowLoadingScreen(false);
    };

    // Determine opacity class
    const contentOpacity = (!showLoadingScreen || !isLoading) ? "opacity-100" : "opacity-0";

    return (
        <>
            {/* Loading Screen */}
            {showLoadingScreen && (
                <LoadingScreen onComplete={handleLoadingComplete} />
            )}

            {/* Main Content */}
            <div
                className={`transition-opacity duration-1000 ${contentOpacity}`}
                suppressHydrationWarning
            >
                {/* Hero Section */}
                <HeroSection />

                {/* Countdown Timer */}
                <CountdownTimer />

                {/* Chief Guests Section */}
                <ChiefGuests />

                {/* Prize Pool Section */}
                <PrizePool />

                {/* Past Events Section */}
                <PastEvents />

                {/* Footer */}
                <Footer />
            </div>
        </>
    );
}
