import { NextResponse } from "next/server";
import { getNinmuById, updateNinmu, deleteNinmu } from "@/lib/ninmu-store";
import { updateNinmuSchema } from "@/lib/schema";

type RouteContext = {
  params: Promise<{ id: string }>;
};

// GET /api/ninmu/[id] - 任務詳細取得
export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const ninmu = await getNinmuById(id);
    if (!ninmu) {
      return NextResponse.json(
        { error: "任務が見つからない" },
        { status: 404 }
      );
    }
    return NextResponse.json(ninmu);
  } catch (error) {
    console.error("任務の取得に失敗:", error);
    return NextResponse.json(
      { error: "任務の取得に失敗した" },
      { status: 500 }
    );
  }
}

// PATCH /api/ninmu/[id] - 任務更新
export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const update = updateNinmuSchema.parse(body);
    const ninmu = await updateNinmu(id, update);

    if (!ninmu) {
      return NextResponse.json(
        { error: "任務が見つからない" },
        { status: 404 }
      );
    }
    return NextResponse.json(ninmu);
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json(
        { error: "入力データが不正だ", details: error },
        { status: 400 }
      );
    }
    console.error("任務の更新に失敗:", error);
    return NextResponse.json(
      { error: "任務の更新に失敗した" },
      { status: 500 }
    );
  }
}

// DELETE /api/ninmu/[id] - 任務削除
export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const deleted = await deleteNinmu(id);
    if (!deleted) {
      return NextResponse.json(
        { error: "任務が見つからない" },
        { status: 404 }
      );
    }
    return NextResponse.json({ message: "任務を削除した" });
  } catch (error) {
    console.error("任務の削除に失敗:", error);
    return NextResponse.json(
      { error: "任務の削除に失敗した" },
      { status: 500 }
    );
  }
}
