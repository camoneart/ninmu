"use client";

import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import type { Ninmu, NinmuStatus } from "@/types/ninmu";
import { ColumnHeader } from "./ColumnHeader";
import { SortableNinmuCard } from "./SortableNinmuCard";

interface KanbanColumnProps {
  status: NinmuStatus;
  title: string;
  ninmuList: Ninmu[];
  onCardClick?: (ninmu: Ninmu) => void;
}

export function KanbanColumn({
  status,
  title,
  ninmuList,
  onCardClick,
}: KanbanColumnProps) {
  const sorted = [...ninmuList].sort((a, b) => a.rank - b.rank);
  const ninmuIds = sorted.map((n) => n.id);

  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <div className="flex flex-col flex-1 min-w-0">
      <ColumnHeader status={status} title={title} count={sorted.length} />
      <div
        ref={setNodeRef}
        className={`bg-surface/50 border border-t-0 border-border-custom rounded-b-lg p-2 flex-1 flex flex-col gap-2 min-h-[200px] overflow-y-auto max-h-[calc(100vh-180px)] transition-colors duration-200 ${
          isOver ? "bg-accent/10 border-accent/30" : ""
        }`}
      >
        <SortableContext items={ninmuIds} strategy={verticalListSortingStrategy}>
          {sorted.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-text-muted text-xs py-8">
              任務なし
            </div>
          ) : (
            sorted.map((ninmu) => (
              <SortableNinmuCard
                key={ninmu.id}
                ninmu={ninmu}
                onClick={() => onCardClick?.(ninmu)}
              />
            ))
          )}
        </SortableContext>
      </div>
    </div>
  );
}
