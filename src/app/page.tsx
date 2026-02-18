import { readData } from "@/lib/ninmu-store";
import { KanbanBoard } from "@/components/board/KanbanBoard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let initialData = null;
  try {
    initialData = await readData();
  } catch {
    // 初回起動時などデータがない場合はnullのまま
  }

  return <KanbanBoard initialData={initialData} />;
}
