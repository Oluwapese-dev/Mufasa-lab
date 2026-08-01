import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function isStateMatching(stateA?: string, stateB?: string): boolean {
  if (!stateA || !stateB) return false;
  
  const normA = stateA.toLowerCase().trim();
  const normB = stateB.toLowerCase().trim();

  if (normA === normB) return true;

  // Handle FCT / Abuja aliases seamlessly
  const fctAliases = ['fct', 'abuja', 'fct, abuja', 'fct,abuja', 'fct - abuja', 'federal capital territory'];
  const isA_FCT = fctAliases.some(alias => normA.includes(alias));
  const isB_FCT = fctAliases.some(alias => normB.includes(alias));
  if (isA_FCT && isB_FCT) return true;

  // General substring / partial inclusion check (e.g. "Lagos State" vs "Lagos")
  const cleanA = normA.replace(/state|region|area|,|-/g, '').trim();
  const cleanB = normB.replace(/state|region|area|,|-/g, '').trim();

  if (cleanA.length > 0 && cleanB.length > 0) {
    if (cleanA.includes(cleanB) || cleanB.includes(cleanA)) return true;
  }

  return false;
}
