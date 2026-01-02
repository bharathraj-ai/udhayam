"use client";

import { Suspense } from "react";
import Navbar from "@/components/home-page-ui/Navbar";
import MagicalCursor from "@/components/home-page-ui/MagicalCursor";
import AnimatedStars from "@/components/home-page-ui/AnimatedStars";
import { DepartmentsGrid } from "@/components/portals/public/departments-grid";
import Footer from "@/components/home-page-ui/Footer";
import { LoadingProvider } from "@/contexts/LoadingContext";
import "../imported-home/home-globals.css";

export default function DepartmentsPage() {
    return (
        <LoadingProvider initialLoading={false}>
            <div className="magical-bg antialiased min-h-screen flex flex-col">
                <AnimatedStars />
                <MagicalCursor />
                <Navbar />
                <main className="relative z-10 flex-1 pt-20">
                    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-white">Loading...</div>}>
                        <DepartmentsGrid />
                    </Suspense>
                </main>
                <div className="relative z-10">
                    <Footer />
                </div>
            </div>
        </LoadingProvider>
    );
}
