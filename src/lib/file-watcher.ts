import path from "path";

const DATA_PATH = path.join(process.cwd(), "data", "ninmu.json");

type Listener = () => void;
const listeners = new Set<Listener>();

let watcherInitialized = false;

/**
 * chokidar を使ってファイル変更を監視し、全リスナーに通知する。
 * サーバーサイドでのみ動作する。
 */
async function initWatcher() {
  if (watcherInitialized) return;
  watcherInitialized = true;

  try {
    const { watch } = await import("chokidar");
    const watcher = watch(DATA_PATH, {
      persistent: true,
      ignoreInitial: true,
      // ファイル書き込みの安定を待つ
      awaitWriteFinish: {
        stabilityThreshold: 100,
        pollInterval: 50,
      },
    });

    watcher.on("change", () => {
      listeners.forEach((fn) => fn());
    });
  } catch {
    // chokidar が利用できない場合（ビルド時など）はスキップ
    watcherInitialized = false;
  }
}

/**
 * ファイル変更リスナーを登録する
 */
export function addChangeListener(listener: Listener): () => void {
  listeners.add(listener);
  initWatcher();

  return () => {
    listeners.delete(listener);
  };
}
