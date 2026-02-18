"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Ninmu } from "@/types/ninmu";
import { NinmuCard } from "./NinmuCard";

interface SortableNinmuCardProps {
  ninmu: Ninmu;
  onClick?: () => void;
}

export function SortableNinmuCard({ ninmu, onClick }: SortableNinmuCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: ninmu.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes}>
      <NinmuCard
        ninmu={ninmu}
        onClick={onClick}
        isDragging={isDragging}
        dragHandleProps={listeners}
      />
    </div>
  );
}
