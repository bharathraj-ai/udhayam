import { BackgroundMagic } from "@/components/ui/background-magic"
import AnimatedStars from "@/components/home-page-ui/AnimatedStars"
import MagicalCursor from "@/components/home-page-ui/MagicalCursor"
import Navbar from "@/components/home-page-ui/Navbar"
import { Footer } from "@/components/footer"
import HomeMap from "@/components/map-interface/HomeMap"
import { LoadingProvider } from "@/contexts/LoadingContext"

const handleDayClick = () => { }

export default function AboutPage() {
    return (
        <LoadingProvider initialLoading={false}>
            <main className="min-h-screen relative overflow-hidden bg-black selection:bg-[#c9a227] selection:text-black font-sans">
                <BackgroundMagic />
                <AnimatedStars />
                <MagicalCursor />

                <Navbar />

                <div className="relative z-10 pt-20">
                    <HomeMap onDayClick={handleDayClick} />
                </div>

                <Footer />
            </main>
        </LoadingProvider>
    )
}
