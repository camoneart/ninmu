import { z } from "zod";

// 札（ふだ）スキーマ
export const fudaSchema = z.object({
  id: z.string(),
  name: z.string(),
  color: z.string(),
  icon: z.string().optional(),
});

// 任務ステータス
export const ninmuStatusSchema = z.enum([
  "backlog",
  "todo",
  "in_progress",
  "completed",
]);

// 優先度（忍者任務ランク）
export const ninmuPrioritySchema = z.enum(["S", "A", "B", "C", "D"]);

// 任務スキーマ
export const ninmuSchema = z.object({
  id: z.string(),
  subject: z.string().min(1, "任務名は必須だ"),
  description: z.string(),
  status: ninmuStatusSchema,
  owner: z.string().optional(),
  activeForm: z.string().optional(),
  blocks: z.array(z.string()),
  blockedBy: z.array(z.string()),
  metadata: z.record(z.string(), z.unknown()),
  fuda: z.array(fudaSchema),
  rank: z.number(),
  priority: ninmuPrioritySchema.optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

// 全体データスキーマ
export const ninmuDataSchema = z.object({
  version: z.literal("1.0.0"),
  projectName: z.string(),
  fuda: z.array(fudaSchema),
  ninmu: z.array(ninmuSchema),
  lastUpdated: z.string(),
});

// 任務作成用スキーマ
export const createNinmuSchema = z.object({
  subject: z.string().min(1, "任務名は必須だ"),
  description: z.string().default(""),
  status: ninmuStatusSchema.default("todo"),
  owner: z.string().optional(),
  activeForm: z.string().optional(),
  fuda: z.array(fudaSchema).default([]),
  priority: ninmuPrioritySchema.optional(),
  metadata: z.record(z.string(), z.unknown()).default({}),
});

// 任務更新用スキーマ
export const updateNinmuSchema = z.object({
  subject: z.string().min(1).optional(),
  description: z.string().optional(),
  status: ninmuStatusSchema.optional(),
  owner: z.string().nullable().optional(),
  activeForm: z.string().nullable().optional(),
  blocks: z.array(z.string()).optional(),
  blockedBy: z.array(z.string()).optional(),
  fuda: z.array(fudaSchema).optional(),
  rank: z.number().optional(),
  priority: ninmuPrioritySchema.nullable().optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

// 札作成用スキーマ
export const createFudaSchema = z.object({
  name: z.string().min(1, "札名は必須だ"),
  color: z.string().min(1, "色は必須だ"),
  icon: z.string().optional(),
});

// 型エクスポート
export type FudaInput = z.infer<typeof fudaSchema>;
export type NinmuInput = z.infer<typeof createNinmuSchema>;
export type NinmuUpdate = z.infer<typeof updateNinmuSchema>;
export type FudaCreateInput = z.infer<typeof createFudaSchema>;
