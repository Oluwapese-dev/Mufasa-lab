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
    const savedCountry = localStorage.getItem("selectedCountry");
    if (savedCountry) {
      setCountryState(savedCountry);
    }
  }, []);

  const setCountry = (newCountry: string) => {
    setCountryState(newCountry);
    localStorage.setItem("selectedCountry", newCountry);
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
