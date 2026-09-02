"use client";

import * as React from "react";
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

  return (
    <div className="flex items-center gap-2">
      <Globe className="h-4 w-4 text-muted-foreground" />
      <Select value={country} onValueChange={setCountry}>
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
