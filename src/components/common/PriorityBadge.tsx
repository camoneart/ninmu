"use client";

import type { NinmuPriority } from "@/types/ninmu";
import { PRIORITY_LABELS } from "@/types/ninmu";
import { narutoTheme } from "@/styles/naruto-theme";

interface PriorityBadgeProps {
  priority: NinmuPriority;
  size?: "sm" | "md";
}

export function PriorityBadge({ priority, size = "sm" }: PriorityBadgeProps) {
  const colors = narutoTheme.priorityColors[priority];
  const sizeClasses = size === "sm" ? "text-[0.65rem] px-1.5 py-0" : "text-xs px-2 py-0.5";

  return (
    <span
      className={`${colors.bg} ${colors.text} ${sizeClasses} font-bold rounded-sm inline-flex items-center`}
    >
      {priority}
    </span>
  );
}
