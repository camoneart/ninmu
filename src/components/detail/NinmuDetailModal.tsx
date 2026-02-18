"use client";

import { useState } from "react";
import type { Ninmu, Fuda, NinmuPriority } from "@/types/ninmu";
import { PRIORITY_LABELS, KANBAN_COLUMNS } from "@/types/ninmu";
import { FudaBadge } from "@/components/common/FudaBadge";
import { PriorityBadge } from "@/components/common/PriorityBadge";
import { formatRelativeTime } from "@/lib/utils";
import {
  X,
  User,
  Calendar,
  Link2,
  Edit3,
  Trash2,
  Save,
} from "lucide-react";

interface NinmuDetailModalProps {
  ninmu: Ninmu;
  allNinmu: Ninmu[];
  allFuda: Fuda[];
  onClose: () => void;
  onUpdate: (id: string, updates: Partial<Ninmu>) => void;
  onDelete: (id: string) => void;
}

export function NinmuDetailModal({
  ninmu,
  allNinmu,
  allFuda,
  onClose,
  onUpdate,
  onDelete,
}: NinmuDetailModalProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editSubject, setEditSubject] = useState(ninmu.subject);
  const [editDescription, setEditDescription] = useState(ninmu.description);
  const [editPriority, setEditPriority] = useState<NinmuPriority | "">(
    ninmu.priority ?? ""
  );

  const blockedByNinmu = allNinmu.filter((n) => ninmu.blockedBy.includes(n.id));
  const blocksNinmu = allNinmu.filter((n) => ninmu.blocks.includes(n.id));

  const handleSave = () => {
    onUpdate(ninmu.id, {
      subject: editSubject,
      description: editDescription,
      priority: editPriority === "" ? undefined : editPriority,
    });
    setIsEditing(false);
  };

  const handleFudaToggle = (fuda: Fuda) => {
    const hasFuda = ninmu.fuda.some((f) => f.id === fuda.id);
    const newFuda = hasFuda
      ? ninmu.fuda.filter((f) => f.id !== fuda.id)
      : [...ninmu.fuda, fuda];
    onUpdate(ninmu.id, { fuda: newFuda });
  };

  return (
    <div
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-surface border border-border-custom rounded-lg w-full max-w-2xl max-h-[85vh] overflow-y-auto animate-scroll-open"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ヘッダー */}
        <div className="sticky top-0 bg-surface border-b border-border-custom px-6 py-4 flex items-center justify-between rounded-t-lg">
          <div className="flex items-center gap-3">
            {ninmu.priority && <PriorityBadge priority={ninmu.priority} size="md" />}
            <span className="text-xs text-text-muted font-mono">{ninmu.id}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="p-1.5 text-text-muted hover:text-foreground rounded hover:bg-surface-hover transition-colors"
            >
              <Edit3 size={16} />
            </button>
            <button
              onClick={() => {
                onDelete(ninmu.id);
                onClose();
              }}
              className="p-1.5 text-text-muted hover:text-hokage-red rounded hover:bg-surface-hover transition-colors"
            >
              <Trash2 size={16} />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-text-muted hover:text-foreground rounded hover:bg-surface-hover transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="px-6 py-4 space-y-5">
          {/* 任務名 */}
          {isEditing ? (
            <input
              value={editSubject}
              onChange={(e) => setEditSubject(e.target.value)}
              className="w-full font-serif font-bold text-xl bg-transparent border-b border-accent/50 pb-1 focus:outline-none focus:border-accent"
            />
          ) : (
            <h2 className="font-serif font-bold text-xl">{ninmu.subject}</h2>
          )}

          {/* ステータスバー */}
          <div className="flex items-center gap-2">
            {KANBAN_COLUMNS.map((col) => (
              <button
                key={col.id}
                onClick={() => onUpdate(ninmu.id, { status: col.id })}
                className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                  ninmu.status === col.id
                    ? "bg-accent text-white border-accent"
                    : "border-border-custom text-text-muted hover:border-accent/50"
                }`}
              >
                {col.title}
              </button>
            ))}
          </div>

          {/* 説明 */}
          <div>
            <h3 className="text-xs text-text-muted font-bold mb-1 uppercase tracking-wider">
              任務詳細
            </h3>
            {isEditing ? (
              <textarea
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                rows={4}
                className="w-full text-sm bg-transparent border border-border-custom rounded p-2 focus:outline-none focus:border-accent resize-y"
              />
            ) : (
              <p className="text-sm text-text-muted whitespace-pre-wrap">
                {ninmu.description || "詳細なし"}
              </p>
            )}
          </div>

          {/* 優先度編集 */}
          {isEditing && (
            <div>
              <h3 className="text-xs text-text-muted font-bold mb-1 uppercase tracking-wider">
                任務ランク
              </h3>
              <div className="flex gap-2">
                {(["S", "A", "B", "C", "D"] as NinmuPriority[]).map((p) => (
                  <button
                    key={p}
                    onClick={() => setEditPriority(editPriority === p ? "" : p)}
                    className={`px-3 py-1 text-xs rounded border transition-colors ${
                      editPriority === p
                        ? "bg-accent text-white border-accent"
                        : "border-border-custom text-text-muted hover:border-accent/50"
                    }`}
                  >
                    {PRIORITY_LABELS[p]}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 保存ボタン */}
          {isEditing && (
            <button
              onClick={handleSave}
              className="flex items-center gap-2 px-4 py-2 bg-konoha-green text-white rounded hover:bg-konoha-green/90 transition-colors text-sm"
            >
              <Save size={14} />
              保存する
            </button>
          )}

          {/* 札（タグ） */}
          <div>
            <h3 className="text-xs text-text-muted font-bold mb-2 uppercase tracking-wider">
              札（ふだ）
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {allFuda.map((fuda) => {
                const isActive = ninmu.fuda.some((f) => f.id === fuda.id);
                return (
                  <button
                    key={fuda.id}
                    onClick={() => handleFudaToggle(fuda)}
                    className={`transition-opacity ${isActive ? "opacity-100" : "opacity-40 hover:opacity-70"}`}
                  >
                    <FudaBadge fuda={fuda} size="md" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* 依存関係 */}
          {(blockedByNinmu.length > 0 || blocksNinmu.length > 0) && (
            <div>
              <h3 className="text-xs text-text-muted font-bold mb-2 uppercase tracking-wider flex items-center gap-1">
                <Link2 size={12} />
                依存関係
              </h3>
              {blockedByNinmu.length > 0 && (
                <div className="mb-2">
                  <span className="text-xs text-hokage-red font-bold">ブロックされている:</span>
                  <ul className="mt-1 space-y-1">
                    {blockedByNinmu.map((n) => (
                      <li key={n.id} className="text-xs text-text-muted flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-hokage-red" />
                        {n.subject}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {blocksNinmu.length > 0 && (
                <div>
                  <span className="text-xs text-naruto-orange font-bold">ブロック中:</span>
                  <ul className="mt-1 space-y-1">
                    {blocksNinmu.map((n) => (
                      <li key={n.id} className="text-xs text-text-muted flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-naruto-orange" />
                        {n.subject}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* メタ情報 */}
          <div className="border-t border-border-custom pt-3 flex items-center justify-between text-xs text-text-muted">
            <div className="flex items-center gap-4">
              {ninmu.owner && (
                <span className="flex items-center gap-1">
                  <User size={12} />
                  {ninmu.owner}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Calendar size={12} />
                作成: {formatRelativeTime(ninmu.createdAt)}
              </span>
            </div>
            <span>更新: {formatRelativeTime(ninmu.updatedAt)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
