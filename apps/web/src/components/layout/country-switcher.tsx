"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Globe } from "lucide-react";
import { useCountry } from "@/components/country-provider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function CountrySwitcher() {
  const { country, setCountry } = useCountry();
  const router = useRouter();

  const handleCountryChange = (newCountry: string) => {
    setCountry(newCountry);
    // Refresh the router to trigger Server Components to re-fetch with new cookie
    router.refresh();
  };

  return (
    <div className="flex items-center gap-2">
      <Globe className="h-4 w-4 text-muted-foreground" />
      <Select value={country} onValueChange={handleCountryChange}>
        <SelectTrigger className="w-[120px] h-8 bg-transparent border-border focus:ring-purple-500">
          <SelectValue placeholder="Select country" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="Nigeria">Nigeria</SelectItem>
          <SelectItem value="Kenya">Kenya</SelectItem>
          <SelectItem value="Ghana">Ghana</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
