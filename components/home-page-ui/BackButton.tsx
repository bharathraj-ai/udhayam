"use client";

import { useRouter } from "next/navigation";

export default function BackButton() {
    const router = useRouter();

    const handleBack = () => {
        // Force navigation to home with skipIntro
        router.push("/public?skipIntro=true");
    };

    return (
        <button
            onClick={handleBack}
            className="fixed top-6 left-6 z-[10001] flex items-center gap-2 text-[#d4c5a9] hover:text-[#c9a227] transition-colors duration-300 group cursor-pointer"
            style={{ pointerEvents: 'auto' }} // Explicitly enable pointer events
            aria-label="Go back to home"
        >
            <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="group-hover:-translate-x-1 transition-transform duration-300"
            >
                <path
                    d="M19 12H5M5 12L12 19M5 12L12 5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
            <span className="text-sm font-medium tracking-wide">Back</span>
        </button>
    );
}
