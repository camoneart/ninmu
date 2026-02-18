import { addChangeListener } from "@/lib/file-watcher";
import { readData } from "@/lib/ninmu-store";

// SSE エンドポイント - リアルタイムデータ更新通知
export async function GET() {
  const encoder = new TextEncoder();

  // クリーンアップ関数を外部で保持（TDZ回避）
  let cleanupFn: (() => void) | null = null;

  const stream = new ReadableStream({
    start(controller) {
      // 初期データ送信
      readData()
        .then((data) => {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(data)}\n\n`)
          );
        })
        .catch(() => {
          // 初期データ送信失敗時はスキップ
        });

      // ファイル変更リスナー
      const removeListener = addChangeListener(async () => {
        try {
          const data = await readData();
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(data)}\n\n`)
          );
        } catch {
          // データ読み込み失敗時はスキップ（次の変更で再試行）
        }
      });

      // ハートビート（30秒ごと）
      const heartbeat = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(": heartbeat\n\n"));
        } catch {
          clearInterval(heartbeat);
        }
      }, 30000);

      // クリーンアップ関数を外部変数に格納
      cleanupFn = () => {
        removeListener();
        clearInterval(heartbeat);
      };
    },
    cancel() {
      if (cleanupFn) cleanupFn();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}

// SSE は動的ルート
export const dynamic = "force-dynamic";
