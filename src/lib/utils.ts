import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number | null | undefined): string {
  if (price == null) return "—";
  return `$${price.toFixed(2)}`;
}

export function formatNumber(value: number | null | undefined, unit?: string): string {
  if (value == null) return "—";
  return unit ? `${value}${unit}` : String(value);
}

export function formatPercent(value: number): string {
  return `${Math.round(value)}%`;
}
