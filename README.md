# ninmu (任務)

NARUTO の世界観をモチーフにした KANBAN タスク管理アプリ。Claude Code と連携し、タスクをリアルタイムに視覚化・管理する。

## 特徴

- **KANBAN ボード** - 巻物庫 / 任務受付 / 遂行中 / 任務完了 の4カラム
- **ドラッグ & ドロップ** - @dnd-kit による直感的な任務の移動と並び替え
- **リアルタイム同期** - SSE (Server-Sent Events) + chokidar によるファイル監視でブラウザに即時反映
- **Claude Code 連携** - post_tool_use hook で TaskCreate/TaskUpdate 操作を自動的に KANBAN ボードへ反映
- **NARUTO テーマ** - 任務ランク (S〜D級)、札 (火遁・風遁・水遁・土遁・雷遁 etc.)、手裏剣スピナー、任務完了スタンプ
- **ダーク/ライトモード** - 昼の里 / 夜の里の切り替え

## 技術スタック

| カテゴリ | 技術 |
|---------|------|
| フレームワーク | Next.js 16 (App Router) |
| UI | React 19 + TypeScript |
| スタイリング | Tailwind CSS 4 |
| ドラッグ & ドロップ | @dnd-kit/core + @dnd-kit/sortable |
| アニメーション | Framer Motion |
| アイコン | Lucide React |
| データストア | ローカル JSON (`data/ninmu.json`) |
| リアルタイム同期 | chokidar (ファイル監視) + SSE |
| バリデーション | Zod 4 |
| パッケージマネージャー | pnpm |

## セットアップ

```bash
# 依存関係のインストール
pnpm install

# 開発サーバー起動
pnpm dev
```

ブラウザで http://localhost:3000 を開く。

## プロジェクト構成

```
ninmu/
├── data/
│   └── ninmu.json           # タスクデータ (ローカル JSON)
├── scripts/
│   └── sync-ninmu.mjs       # Claude Code Hook 同期スクリプト
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── ninmu/        # CRUD API (GET/POST)
│   │   │   │   └── [id]/     # 個別任務 API (PATCH/DELETE)
│   │   │   ├── fuda/         # 札一覧 API
│   │   │   └── stream/       # SSE エンドポイント
│   │   ├── globals.css       # グローバルスタイル + NARUTO テーマ CSS
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── board/            # KANBAN ボード関連
│   │   ├── common/           # 共通コンポーネント (FudaBadge, PriorityBadge, NarutoSpinner)
│   │   ├── detail/           # 任務詳細モーダル
│   │   ├── layout/           # ヘッダー
│   │   └── providers/        # ThemeProvider
│   ├── hooks/                # useNinmuData, useNinmuStream
│   ├── lib/                  # ninmu-store, file-watcher, schema, utils
│   ├── styles/               # naruto-theme.ts
│   └── types/                # 型定義
└── package.json
```

## Claude Code 連携

Claude Code の `post_tool_use` hook を設定すると、`TaskCreate` / `TaskUpdate` の実行時に `data/ninmu.json` が自動更新され、ブラウザのKANBANボードにリアルタイム反映される。

### Hook 設定例

```json
{
  "hooks": {
    "post_tool_use": [
      {
        "matcher": "TaskCreate|TaskUpdate",
        "hooks": [
          {
            "type": "command",
            "command": "node /path/to/ninmu/scripts/sync-ninmu.mjs"
          }
        ]
      }
    ]
  }
}
```

## データ構造

`data/ninmu.json` の任務データ:

```typescript
interface Ninmu {
  id: string;
  subject: string;          // 任務名
  description: string;      // 任務詳細
  status: NinmuStatus;      // backlog | todo | in_progress | completed
  owner?: string;           // 担当忍者
  fuda: Fuda[];             // 札 (タグ)
  rank: number;             // カラム内の順序
  priority?: NinmuPriority; // S | A | B | C | D
  blocks: string[];         // この任務がブロックしている任務 ID
  blockedBy: string[];      // この任務をブロックしている任務 ID
}
```

## ライセンス

MIT
