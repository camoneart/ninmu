"use client";

import type { Ninmu } from "@/types/ninmu";
import { FudaBadge } from "@/components/common/FudaBadge";
import { PriorityBadge } from "@/components/common/PriorityBadge";
import { formatRelativeTime, cn } from "@/lib/utils";
import { User, Link2, GripVertical } from "lucide-react";

interface NinmuCardProps {
  ninmu: Ninmu;
  onClick?: () => void;
  isDragging?: boolean;
  dragHandleProps?: Record<string, unknown>;
}

export function NinmuCard({
  ninmu,
  onClick,
  isDragging = false,
  dragHandleProps,
}: NinmuCardProps) {
  const isCompleted = ninmu.status === "completed";
  const hasBlockers = ninmu.blockedBy.length > 0;
  const hasBlocking = ninmu.blocks.length > 0;

  return (
    <div
      onClick={onClick}
      className={cn(
        "ninmu-card rounded-md p-3 cursor-pointer",
        "border border-border-custom hover:border-accent/50",
        "transition-all duration-150",
        "hover:shadow-md",
        isDragging && "dragging",
        isCompleted && "opacity-70",
        hasBlockers && "border-l-red-500"
      )}
    >
      {/* ドラッグハンドル + 優先度 */}
      <div className="flex items-center gap-2 mb-1.5">
        {dragHandleProps && (
          <div
            {...dragHandleProps}
            className="text-text-muted hover:text-foreground cursor-grab active:cursor-grabbing"
          >
            <GripVertical size={14} />
          </div>
        )}
        {ninmu.priority && <PriorityBadge priority={ninmu.priority} />}
      </div>

      {/* 任務名 */}
      <h3
        className={cn(
          "text-sm font-medium leading-snug mb-1.5",
          isCompleted && "line-through text-text-muted"
        )}
      >
        {ninmu.subject}
      </h3>

      {/* 進行中の表示 */}
      {ninmu.activeForm && ninmu.status === "in_progress" && (
        <p className="text-xs text-naruto-orange mb-1.5 truncate">
          {ninmu.activeForm}
        </p>
      )}

      {/* 札（タグ） */}
      {ninmu.fuda.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2">
          {ninmu.fuda.map((f) => (
            <FudaBadge key={f.id} fuda={f} />
          ))}
        </div>
      )}

      {/* フッター情報 */}
      <div className="flex items-center justify-between text-[0.65rem] text-text-muted">
        <div className="flex items-center gap-2">
          {ninmu.owner && (
            <span className="flex items-center gap-0.5">
              <User size={10} />
              {ninmu.owner}
            </span>
          )}
          {(hasBlockers || hasBlocking) && (
            <span className="flex items-center gap-0.5 text-hokage-red">
              <Link2 size={10} />
              {hasBlockers
                ? `${ninmu.blockedBy.length}件待ち`
                : `${ninmu.blocks.length}件ブロック中`}
            </span>
          )}
        </div>
        <span>{formatRelativeTime(ninmu.updatedAt)}</span>
      </div>

      {/* 完了スタンプ */}
      {isCompleted && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
          <span className="animate-stamp text-hokage-red font-serif font-bold text-lg opacity-0 border-2 border-hokage-red rounded px-2 py-0.5 rotate-[-12deg] inline-block">
            任務完了
          </span>
        </div>
      )}
    </div>
  );
}
