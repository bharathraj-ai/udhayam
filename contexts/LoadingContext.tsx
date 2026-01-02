"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface LoadingContextType {
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  hasPlayedIntro: boolean;
  setHasPlayedIntro: (played: boolean) => void;
}

const LoadingContext = createContext<LoadingContextType | undefined>(undefined);

export function LoadingProvider({
  children,
  initialLoading = true
}: {
  children: ReactNode;
  initialLoading?: boolean;
}) {
  // Initialize with provided prop, but check sessionStorage in effect
  const [isLoading, setIsLoading] = useState(initialLoading);
  const [hasPlayedIntro, setHasPlayedIntroState] = useState(false);

  // Sync with sessionStorage on mount
  useEffect(() => {
    const stored = sessionStorage.getItem("hasPlayedIntro");
    if (stored === "true") {
      setHasPlayedIntroState(true);
      // If we've already played, we shouldn't be loading (unless overridden elsewhere)
      setIsLoading(false);
    }
  }, []);

  const setHasPlayedIntro = (played: boolean) => {
    setHasPlayedIntroState(played);
    sessionStorage.setItem("hasPlayedIntro", played.toString());
  };

  return (
    <LoadingContext.Provider value={{ isLoading, setIsLoading, hasPlayedIntro, setHasPlayedIntro }}>
      {children}
    </LoadingContext.Provider>
  );
}

export function useLoading() {
  const context = useContext(LoadingContext);
  if (context === undefined) {
    throw new Error("useLoading must be used within a LoadingProvider");
  }
  return context;
}

