"use client";

import type { Fuda } from "@/types/ninmu";
import {
  Flame,
  Wind,
  Droplets,
  Mountain,
  Zap,
  Bug,
  Sparkles,
  ScrollText,
  Tag,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

const ICON_MAP: Record<string, LucideIcon> = {
  flame: Flame,
  wind: Wind,
  droplets: Droplets,
  mountain: Mountain,
  zap: Zap,
  bug: Bug,
  sparkles: Sparkles,
  scroll: ScrollText,
};

interface FudaBadgeProps {
  fuda: Fuda;
  size?: "sm" | "md";
  onRemove?: () => void;
}

export function FudaBadge({ fuda, size = "sm", onRemove }: FudaBadgeProps) {
  const IconComponent = fuda.icon ? ICON_MAP[fuda.icon] : Tag;
  const iconSize = size === "sm" ? 10 : 12;

  return (
    <span
      className="fuda-badge inline-flex items-center gap-1 whitespace-nowrap"
      style={{
        backgroundColor: `${fuda.color}20`,
        color: fuda.color,
        borderLeft: `2px solid ${fuda.color}`,
      }}
    >
      {IconComponent && <IconComponent size={iconSize} />}
      <span>{fuda.name}</span>
      {onRemove && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="ml-0.5 opacity-60 hover:opacity-100"
        >
          ×
        </button>
      )}
    </span>
  );
}
