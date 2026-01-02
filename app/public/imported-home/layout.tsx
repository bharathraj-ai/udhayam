import { LoadingProvider } from "@/contexts/LoadingContext";

export default function HomeLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <div className="magical-bg antialiased min-h-screen">
            <LoadingProvider>
                <main className="relative z-10">
                    {children}
                </main>
            </LoadingProvider>
        </div>
    );
}
