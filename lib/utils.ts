import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { ClassificationType, PriorityLevel, ImpactLevel, RiskLevel } from "@/types/analysis";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateString: string): string {
  try {
    const date = new Date(dateString);
    const now = new Date();
    const diffSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffSeconds < 60) return "Just now";
    if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`;
    if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)}h ago`;
    if (diffSeconds < 604800) return `${Math.floor(diffSeconds / 86400)}d ago`;

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch (e) {
    return dateString;
  }
}

export function getClassificationColor(classification: ClassificationType) {
  switch (classification) {
    case "BUG":
      return "bg-[#FF5C5C]/15 text-[#FF5C5C] border-[#FF5C5C]/30";
    case "PERFORMANCE":
      return "bg-[#F5C451]/15 text-[#F5C451] border-[#F5C451]/30";
    case "FEATURE":
      return "bg-[#8BB8FF]/15 text-[#8BB8FF] border-[#8BB8FF]/30";
    case "ENHANCEMENT":
      return "bg-[#C49AFF]/15 text-[#C49AFF] border-[#C49AFF]/30";
    default:
      return "bg-card text-text-secondary border-border";
  }
}

export function getPriorityColor(priority: PriorityLevel) {
  switch (priority) {
    case "HIGH":
      return "bg-[#FF5C5C]/15 text-[#FF5C5C] border-[#FF5C5C]/30";
    case "MEDIUM":
      return "bg-[#F5C451]/15 text-[#F5C451] border-[#F5C451]/30";
    case "LOW":
      return "bg-[#72E06A]/15 text-[#72E06A] border-[#72E06A]/30";
    default:
      return "bg-card text-text-secondary border-border";
  }
}

export function getImpactColor(impact: ImpactLevel) {
  switch (impact) {
    case "HIGH":
      return "text-[#FF5C5C] bg-[#FF5C5C]/10 border-[#FF5C5C]/20";
    case "MEDIUM":
      return "text-[#F5C451] bg-[#F5C451]/10 border-[#F5C451]/20";
    case "LOW":
      return "text-[#72E06A] bg-[#72E06A]/10 border-[#72E06A]/20";
  }
}

export function getRiskColor(risk: RiskLevel) {
  switch (risk) {
    case "HIGH":
      return "text-[#FF5C5C] bg-[#FF5C5C]/15 border-[#FF5C5C]/30";
    case "MEDIUM":
      return "text-[#F5C451] bg-[#F5C451]/15 border-[#F5C451]/30";
    case "LOW":
      return "text-[#72E06A] bg-[#72E06A]/15 border-[#72E06A]/30";
  }
}
