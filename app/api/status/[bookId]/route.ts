import { NextRequest, NextResponse } from "next/server";
import { N8N_STATUS_URL } from "@/lib/n8n";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ bookId: string }> }
) {
  const { bookId } = await params;

  const res = await fetch(`${N8N_STATUS_URL}?book_id=${bookId}`, {
    cache: "no-store",
  });

  if (!res.ok) {
    return NextResponse.json(
      { error: "查询失败" },
      { status: res.status }
    );
  }

  const data = await res.json();
  return NextResponse.json(data);
}
