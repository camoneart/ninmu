#!/usr/bin/env node

/**
 * Claude Code Hook 同期スクリプト
 *
 * Claude Code の post_tool_use hook で TaskCreate/TaskUpdate 実行時に呼び出され、
 * data/ninmu.json を自動更新する。
 *
 * Hook 入力は stdin から JSON として渡される。
 * 形式: { tool_name: string, tool_input: object, tool_result: object }
 */

import { readFileSync, writeFileSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { randomBytes } from "crypto";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_PATH = join(__dirname, "..", "data", "ninmu.json");

// ステータスマッピング: Claude Code → ninmu
const STATUS_MAP = {
  pending: "todo",
  in_progress: "in_progress",
  completed: "completed",
};

function generateId() {
  return `ninmu-${randomBytes(4).toString("hex")}`;
}

function readData() {
  if (!existsSync(DATA_PATH)) {
    return {
      version: "1.0.0",
      projectName: "ninmu",
      fuda: [],
      ninmu: [],
      lastUpdated: new Date().toISOString(),
    };
  }
  return JSON.parse(readFileSync(DATA_PATH, "utf-8"));
}

function writeData(data) {
  data.lastUpdated = new Date().toISOString();
  writeFileSync(DATA_PATH, JSON.stringify(data, null, 2), "utf-8");
}

async function main() {
  // stdin からフック入力を読み取る
  let input = "";
  for await (const chunk of process.stdin) {
    input += chunk;
  }

  if (!input.trim()) {
    process.exit(0);
  }

  let hookData;
  try {
    hookData = JSON.parse(input);
  } catch {
    // JSON パースエラー時はスキップ
    process.exit(0);
  }

  const { tool_name, tool_input, tool_result } = hookData;

  if (!tool_name || !tool_result) {
    process.exit(0);
  }

  const data = readData();
  const now = new Date().toISOString();

  if (tool_name === "TaskCreate") {
    // 新規任務作成
    const result = typeof tool_result === "string" ? {} : tool_result;
    const taskId = result.id || result.taskId;
    const subject = tool_input?.subject || result.subject || "無題の任務";
    const description = tool_input?.description || result.description || "";

    // 重複チェック（metadata.claudeTaskId で識別）
    const existing = data.ninmu.find(
      (n) => n.metadata?.claudeTaskId === String(taskId)
    );
    if (existing) {
      process.exit(0);
    }

    const maxRank = data.ninmu
      .filter((n) => n.status === "todo")
      .reduce((max, n) => Math.max(max, n.rank), 0);

    data.ninmu.push({
      id: generateId(),
      subject,
      description,
      status: "todo",
      owner: undefined,
      blocks: [],
      blockedBy: [],
      metadata: { claudeTaskId: String(taskId) },
      fuda: [],
      rank: maxRank + 1,
      priority: undefined,
      createdAt: now,
      updatedAt: now,
    });

    writeData(data);
  } else if (tool_name === "TaskUpdate") {
    // 任務更新
    const taskId = tool_input?.taskId;
    if (!taskId) {
      process.exit(0);
    }

    const ninmu = data.ninmu.find(
      (n) => n.metadata?.claudeTaskId === String(taskId)
    );

    if (!ninmu) {
      // ninmu.json に対応するタスクがない場合はスキップ
      process.exit(0);
    }

    // ステータスマッピング
    if (tool_input.status && STATUS_MAP[tool_input.status]) {
      ninmu.status = STATUS_MAP[tool_input.status];
    }

    if (tool_input.subject) {
      ninmu.subject = tool_input.subject;
    }

    if (tool_input.description) {
      ninmu.description = tool_input.description;
    }

    if (tool_input.activeForm) {
      ninmu.activeForm = tool_input.activeForm;
    }

    if (tool_input.owner) {
      ninmu.owner = tool_input.owner;
    }

    ninmu.updatedAt = now;
    writeData(data);
  }
}

main().catch(() => {
  process.exit(0);
});
