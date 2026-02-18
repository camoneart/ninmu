"use client";

import type { NinmuStatus } from "@/types/ninmu";
import { narutoTheme } from "@/styles/naruto-theme";
import { Archive, ClipboardList, Loader, CheckCircle2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";

const COLUMN_ICONS: Record<NinmuStatus, LucideIcon> = {
  backlog: Archive,
  todo: ClipboardList,
  in_progress: Loader,
  completed: CheckCircle2,
};

interface ColumnHeaderProps {
  status: NinmuStatus;
  title: string;
  count: number;
}

export function ColumnHeader({ status, title, count }: ColumnHeaderProps) {
  const colors = narutoTheme.columnColors[status];
  const Icon = COLUMN_ICONS[status];

  return (
    <div
      className={`bg-gradient-to-r ${colors.header} dark:${colors.header} ${colors.headerLight} rounded-t-lg px-3 py-2`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon size={16} className="text-white dark:text-white text-gray-700" />
          <h2 className="font-serif font-bold text-sm text-white dark:text-white text-gray-700">
            {title}
          </h2>
        </div>
        <span
          className={`${colors.badge} text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center`}
        >
          {count}
        </span>
      </div>
    </div>
  );
}
