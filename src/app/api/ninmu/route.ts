import { NextResponse } from "next/server";
import { getAllNinmu, createNinmu, readData } from "@/lib/ninmu-store";
import { createNinmuSchema } from "@/lib/schema";

// GET /api/ninmu - 全データ取得（任務一覧 + 札一覧）
export async function GET() {
  try {
    const data = await readData();
    return NextResponse.json(data);
  } catch (error) {
    console.error("任務の取得に失敗:", error);
    return NextResponse.json(
      { error: "任務の取得に失敗した" },
      { status: 500 }
    );
  }
}

// POST /api/ninmu - 任務作成
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const input = createNinmuSchema.parse(body);
    const ninmu = await createNinmu(input);
    return NextResponse.json(ninmu, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json(
        { error: "入力データが不正だ", details: error },
        { status: 400 }
      );
    }
    console.error("任務の作成に失敗:", error);
    return NextResponse.json(
      { error: "任務の作成に失敗した" },
      { status: 500 }
    );
  }
}
