import { NextResponse } from "next/server";
import { getAllFuda, createFuda, deleteFuda } from "@/lib/ninmu-store";
import { createFudaSchema } from "@/lib/schema";

// GET /api/fuda - 全札取得
export async function GET() {
  try {
    const fuda = await getAllFuda();
    return NextResponse.json(fuda);
  } catch (error) {
    console.error("札の取得に失敗:", error);
    return NextResponse.json(
      { error: "札の取得に失敗した" },
      { status: 500 }
    );
  }
}

// POST /api/fuda - 札作成
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const input = createFudaSchema.parse(body);
    const fuda = await createFuda(input);
    return NextResponse.json(fuda, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json(
        { error: "入力データが不正だ", details: error },
        { status: 400 }
      );
    }
    console.error("札の作成に失敗:", error);
    return NextResponse.json(
      { error: "札の作成に失敗した" },
      { status: 500 }
    );
  }
}

// DELETE /api/fuda - 札削除（クエリパラメータ ?id=xxx）
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { error: "札のIDが必要だ" },
        { status: 400 }
      );
    }

    const deleted = await deleteFuda(id);
    if (!deleted) {
      return NextResponse.json(
        { error: "札が見つからない" },
        { status: 404 }
      );
    }
    return NextResponse.json({ message: "札を削除した" });
  } catch (error) {
    console.error("札の削除に失敗:", error);
    return NextResponse.json(
      { error: "札の削除に失敗した" },
      { status: 500 }
    );
  }
}
