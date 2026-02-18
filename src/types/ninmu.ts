// 任務（にんむ）- NARUTO テーマ KANBAN タスク管理型定義

export type NinmuStatus = "backlog" | "todo" | "in_progress" | "completed";

export type NinmuPriority = "S" | "A" | "B" | "C" | "D";

export interface Fuda {
  id: string;
  name: string;
  color: string;
  icon?: string;
}

export interface Ninmu {
  id: string;
  subject: string;
  description: string;
  status: NinmuStatus;
  owner?: string;
  activeForm?: string;
  blocks: string[];
  blockedBy: string[];
  metadata: Record<string, unknown>;
  fuda: Fuda[];
  rank: number;
  priority?: NinmuPriority;
  createdAt: string;
  updatedAt: string;
}

export interface NinmuData {
  version: "1.0.0";
  projectName: string;
  fuda: Fuda[];
  ninmu: Ninmu[];
  lastUpdated: string;
}

// KANBAN カラム定義
export interface KanbanColumn {
  id: NinmuStatus;
  title: string;
  color: string;
}

export const KANBAN_COLUMNS: KanbanColumn[] = [
  { id: "backlog", title: "巻物庫", color: "gray" },
  { id: "todo", title: "任務受付", color: "blue" },
  { id: "in_progress", title: "遂行中", color: "orange" },
  { id: "completed", title: "任務完了", color: "green" },
] as const;

// 優先度ラベル（忍者任務ランク）
export const PRIORITY_LABELS: Record<NinmuPriority, string> = {
  S: "S級任務",
  A: "A級任務",
  B: "B級任務",
  C: "C級任務",
  D: "D級任務",
};

// Claude Code ステータスマッピング
export const STATUS_MAP = {
  pending: "todo",
  in_progress: "in_progress",
  completed: "completed",
} as const satisfies Record<string, NinmuStatus>;
