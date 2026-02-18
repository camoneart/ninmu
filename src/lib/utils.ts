import { type NinmuStatus } from "@/types/ninmu";

/**
 * カラムの表示色を CSS クラスとして返す
 */
export function getColumnColorClass(status: NinmuStatus): string {
  const colors: Record<NinmuStatus, string> = {
    backlog: "bg-gray-500",
    todo: "bg-blue-500",
    in_progress: "bg-orange-500",
    completed: "bg-green-500",
  };
  return colors[status];
}

/**
 * 優先度のカラークラスを返す
 */
export function getPriorityColorClass(
  priority: "S" | "A" | "B" | "C" | "D"
): string {
  const colors = {
    S: "bg-red-600 text-white",
    A: "bg-orange-500 text-white",
    B: "bg-yellow-500 text-black",
    C: "bg-blue-500 text-white",
    D: "bg-gray-400 text-white",
  };
  return colors[priority];
}

/**
 * 日付を「〇〇前」形式でフォーマット
 */
export function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMinutes < 1) return "たった今";
  if (diffMinutes < 60) return `${diffMinutes}分前`;
  if (diffHours < 24) return `${diffHours}時間前`;
  if (diffDays < 30) return `${diffDays}日前`;
  return date.toLocaleDateString("ja-JP");
}

/**
 * cn - className 結合ユーティリティ
 */
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(" ");
}
