"use client";

import { useState, useCallback } from "react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import type { Ninmu, NinmuData, NinmuStatus } from "@/types/ninmu";
import { KANBAN_COLUMNS } from "@/types/ninmu";
import { KanbanColumn } from "./KanbanColumn";
import { NinmuCard } from "./NinmuCard";
import { Header } from "@/components/layout/Header";
import { NarutoSpinner } from "@/components/common/NarutoSpinner";
import { NinmuDetailModal } from "@/components/detail/NinmuDetailModal";
import { useNinmuData } from "@/hooks/useNinmuData";

interface KanbanBoardProps {
  initialData: NinmuData | null;
}

export function KanbanBoard({ initialData }: KanbanBoardProps) {
  const { data, moveNinmu, updateNinmu, createNinmu, deleteNinmu } = useNinmuData(initialData);
  const [activeNinmu, setActiveNinmu] = useState<Ninmu | null>(null);
  const [selectedNinmu, setSelectedNinmu] = useState<Ninmu | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newSubject, setNewSubject] = useState("");
  const [newDescription, setNewDescription] = useState("");

  const handleCreate = async () => {
    if (!newSubject.trim()) return;
    await createNinmu({ subject: newSubject, description: newDescription });
    setNewSubject("");
    setNewDescription("");
    setShowCreateModal(false);
  };

  // D&D センサー設定
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      const { active } = event;
      const ninmu = data?.ninmu.find((n) => n.id === active.id);
      if (ninmu) setActiveNinmu(ninmu);
    },
    [data]
  );

  const handleDragOver = useCallback(
    (event: DragOverEvent) => {
      const { active, over } = event;
      if (!over || !data) return;

      const activeId = active.id as string;
      const overId = over.id as string;

      // カラムの上にドラッグされた場合
      const isOverColumn = KANBAN_COLUMNS.some((col) => col.id === overId);
      if (isOverColumn) {
        const activeNinmu = data.ninmu.find((n) => n.id === activeId);
        if (activeNinmu && activeNinmu.status !== overId) {
          const targetColumn = data.ninmu.filter((n) => n.status === overId);
          const newRank = targetColumn.length + 1;
          moveNinmu(activeId, overId as NinmuStatus, newRank);
        }
        return;
      }

      // 別の任務カードの上にドラッグされた場合
      const overNinmu = data.ninmu.find((n) => n.id === overId);
      const activeNinmuItem = data.ninmu.find((n) => n.id === activeId);
      if (overNinmu && activeNinmuItem && activeNinmuItem.status !== overNinmu.status) {
        moveNinmu(activeId, overNinmu.status, overNinmu.rank);
      }
    },
    [data, moveNinmu]
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      setActiveNinmu(null);

      if (!over || !data) return;

      const activeId = active.id as string;
      const overId = over.id as string;

      if (activeId === overId) return;

      // カラム内の並び替え
      const activeNinmuItem = data.ninmu.find((n) => n.id === activeId);
      const overNinmu = data.ninmu.find((n) => n.id === overId);

      if (activeNinmuItem && overNinmu && activeNinmuItem.status === overNinmu.status) {
        moveNinmu(activeId, activeNinmuItem.status, overNinmu.rank);
      }
    },
    [data, moveNinmu]
  );

  if (!data) {
    return (
      <div className="h-screen flex flex-col items-center justify-center gap-4">
        <NarutoSpinner size={60} />
        <p className="text-text-muted font-serif">任務を読み込み中...</p>
      </div>
    );
  }

  const ninmuByStatus = KANBAN_COLUMNS.map((col) => ({
    ...col,
    ninmuList: data.ninmu.filter((n) => n.status === col.id),
  }));

  return (
    <div className="h-screen flex flex-col bg-background">
      <Header
        projectName={data.projectName}
        ninmuCount={data.ninmu.length}
        onCreateNinmu={() => setShowCreateModal(true)}
      />

      {/* KANBAN ボード */}
      <main className="flex-1 overflow-x-auto p-4">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-3 h-full">
            {ninmuByStatus.map((col) => (
              <KanbanColumn
                key={col.id}
                status={col.id}
                title={col.title}
                ninmuList={col.ninmuList}
                onCardClick={(ninmu) => setSelectedNinmu(ninmu)}
              />
            ))}
          </div>

          {/* ドラッグ中のオーバーレイ */}
          <DragOverlay>
            {activeNinmu && (
              <div className="drag-overlay">
                <NinmuCard ninmu={activeNinmu} isDragging />
              </div>
            )}
          </DragOverlay>
        </DndContext>
      </main>

      {/* 新規任務作成モーダル */}
      {showCreateModal && (
        <div
          className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
          onClick={() => setShowCreateModal(false)}
        >
          <div
            className="bg-surface border border-border-custom rounded-lg p-6 w-full max-w-md animate-scroll-open"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-serif font-bold text-lg mb-4">新規任務を発令</h2>
            <div className="space-y-3">
              <input
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                placeholder="任務名..."
                className="w-full bg-transparent border border-border-custom rounded px-3 py-2 text-sm focus:outline-none focus:border-accent"
                autoFocus
                onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              />
              <textarea
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="任務の詳細..."
                rows={3}
                className="w-full bg-transparent border border-border-custom rounded px-3 py-2 text-sm focus:outline-none focus:border-accent resize-y"
              />
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-sm text-text-muted hover:text-foreground transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={handleCreate}
                  disabled={!newSubject.trim()}
                  className="px-4 py-2 bg-konoha-green text-white text-sm rounded hover:bg-konoha-green/90 transition-colors disabled:opacity-50"
                >
                  任務を発令する
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 詳細モーダル */}
      {selectedNinmu && (
        <NinmuDetailModal
          ninmu={selectedNinmu}
          allNinmu={data.ninmu}
          allFuda={data.fuda}
          onClose={() => setSelectedNinmu(null)}
          onUpdate={(id, updates) => {
            updateNinmu(id, updates);
            // モーダル内の表示も更新
            setSelectedNinmu((prev) =>
              prev && prev.id === id ? { ...prev, ...updates, updatedAt: new Date().toISOString() } : prev
            );
          }}
          onDelete={(id) => {
            deleteNinmu(id);
            setSelectedNinmu(null);
          }}
        />
      )}
    </div>
  );
}
