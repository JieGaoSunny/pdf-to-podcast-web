import { NextRequest, NextResponse } from "next/server";
import { N8N_FORM_URL } from "@/lib/n8n";

export async function POST(request: NextRequest) {
  const formData = await request.formData();

  // 转发 multipart 表单到 n8n Form Trigger
  const res = await fetch(N8N_FORM_URL, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    return NextResponse.json(
      { error: "上传失败" },
      { status: res.status }
    );
  }

  const data = await res.json();
  return NextResponse.json(data);
}
