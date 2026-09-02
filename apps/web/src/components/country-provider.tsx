"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

type CountryContextType = {
  country: string;
  setCountry: (country: string) => void;
};

const CountryContext = createContext<CountryContextType | undefined>(undefined);

export function CountryProvider({ children }: { children: React.ReactNode }) {
  const [country, setCountryState] = useState<string>("Nigeria");

  // Load from localStorage on mount
  useEffect(() => {
    // Check if we need to initialize from cookie or localStorage
    const savedCountry = localStorage.getItem("selectedCountry") || "Nigeria";
    setCountryState(savedCountry);
    
    // Ensure cookie matches state on initial load for server components
    document.cookie = `country=${savedCountry}; path=/; max-age=31536000`;
  }, []);

  const setCountry = (newCountry: string) => {
    setCountryState(newCountry);
    localStorage.setItem("selectedCountry", newCountry);
    document.cookie = `country=${newCountry}; path=/; max-age=31536000`;
  };

  return (
    <CountryContext.Provider value={{ country, setCountry }}>
      {children}
    </CountryContext.Provider>
  );
}

export function useCountry() {
  const context = useContext(CountryContext);
  if (context === undefined) {
    throw new Error("useCountry must be used within a CountryProvider");
  }
  return context;
}
