import { readFile, writeFile } from "fs/promises";
import { existsSync } from "fs";
import path from "path";
import { nanoid } from "nanoid";
import { ninmuDataSchema } from "./schema";
import type { NinmuData, Ninmu, Fuda } from "@/types/ninmu";
import type { NinmuInput, NinmuUpdate, FudaCreateInput } from "./schema";

const DATA_PATH = path.join(process.cwd(), "data", "ninmu.json");

// 書き込みロック（同時書き込み防止）
let writeLock = false;

async function acquireLock(): Promise<void> {
  while (writeLock) {
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  writeLock = true;
}

function releaseLock(): void {
  writeLock = false;
}

/**
 * JSONファイルからデータを読み込む
 */
export async function readData(): Promise<NinmuData> {
  if (!existsSync(DATA_PATH)) {
    const initial: NinmuData = {
      version: "1.0.0",
      projectName: "ninmu",
      fuda: [],
      ninmu: [],
      lastUpdated: new Date().toISOString(),
    };
    await writeData(initial);
    return initial;
  }

  const raw = await readFile(DATA_PATH, "utf-8");
  const parsed = JSON.parse(raw);
  return ninmuDataSchema.parse(parsed);
}

/**
 * JSONファイルにデータを書き込む
 */
async function writeData(data: NinmuData): Promise<void> {
  data.lastUpdated = new Date().toISOString();
  const json = JSON.stringify(data, null, 2);
  await writeFile(DATA_PATH, json, "utf-8");
}

// --- 任務 CRUD ---

/**
 * 全任務を取得
 */
export async function getAllNinmu(): Promise<Ninmu[]> {
  const data = await readData();
  return data.ninmu;
}

/**
 * IDで任務を取得
 */
export async function getNinmuById(id: string): Promise<Ninmu | undefined> {
  const data = await readData();
  return data.ninmu.find((n) => n.id === id);
}

/**
 * 任務を作成
 */
export async function createNinmu(input: NinmuInput): Promise<Ninmu> {
  await acquireLock();
  try {
    const data = await readData();
    const maxRank = data.ninmu
      .filter((n) => n.status === (input.status ?? "todo"))
      .reduce((max, n) => Math.max(max, n.rank), 0);

    const now = new Date().toISOString();
    const ninmu: Ninmu = {
      id: `ninmu-${nanoid(8)}`,
      subject: input.subject,
      description: input.description ?? "",
      status: input.status ?? "todo",
      owner: input.owner,
      activeForm: input.activeForm,
      blocks: [],
      blockedBy: [],
      metadata: input.metadata ?? {},
      fuda: input.fuda ?? [],
      rank: maxRank + 1,
      priority: input.priority,
      createdAt: now,
      updatedAt: now,
    };

    data.ninmu.push(ninmu);
    await writeData(data);
    return ninmu;
  } finally {
    releaseLock();
  }
}

/**
 * 任務を更新
 */
export async function updateNinmu(
  id: string,
  update: NinmuUpdate
): Promise<Ninmu | null> {
  await acquireLock();
  try {
    const data = await readData();
    const index = data.ninmu.findIndex((n) => n.id === id);
    if (index === -1) return null;

    const existing = data.ninmu[index];
    const updated: Ninmu = {
      ...existing,
      ...Object.fromEntries(
        Object.entries(update).filter(([, v]) => v !== undefined)
      ),
      updatedAt: new Date().toISOString(),
    };

    data.ninmu[index] = updated;
    await writeData(data);
    return updated;
  } finally {
    releaseLock();
  }
}

/**
 * 任務を削除
 */
export async function deleteNinmu(id: string): Promise<boolean> {
  await acquireLock();
  try {
    const data = await readData();
    const index = data.ninmu.findIndex((n) => n.id === id);
    if (index === -1) return false;

    // 依存関係のクリーンアップ
    data.ninmu.forEach((n) => {
      n.blocks = n.blocks.filter((bid) => bid !== id);
      n.blockedBy = n.blockedBy.filter((bid) => bid !== id);
    });

    data.ninmu.splice(index, 1);
    await writeData(data);
    return true;
  } finally {
    releaseLock();
  }
}

// --- 札 CRUD ---

/**
 * 全札を取得
 */
export async function getAllFuda(): Promise<Fuda[]> {
  const data = await readData();
  return data.fuda;
}

/**
 * 札を作成
 */
export async function createFuda(input: FudaCreateInput): Promise<Fuda> {
  await acquireLock();
  try {
    const data = await readData();
    const fuda: Fuda = {
      id: `fuda-${nanoid(8)}`,
      name: input.name,
      color: input.color,
      icon: input.icon,
    };

    data.fuda.push(fuda);
    await writeData(data);
    return fuda;
  } finally {
    releaseLock();
  }
}

/**
 * 札を削除
 */
export async function deleteFuda(id: string): Promise<boolean> {
  await acquireLock();
  try {
    const data = await readData();
    const index = data.fuda.findIndex((f) => f.id === id);
    if (index === -1) return false;

    // 任務からも札を削除
    data.ninmu.forEach((n) => {
      n.fuda = n.fuda.filter((f) => f.id !== id);
    });

    data.fuda.splice(index, 1);
    await writeData(data);
    return true;
  } finally {
    releaseLock();
  }
}
