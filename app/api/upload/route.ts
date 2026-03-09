import { NextRequest, NextResponse } from "next/server";
import { N8N_FORM_URL } from "@/lib/n8n";

export async function POST(request: NextRequest) {
  const formData = await request.formData();

  // n8n Form Trigger 的实际提交地址：/form/ → /webhook/
  const webhookUrl = N8N_FORM_URL.replace("/form/", "/webhook/");

  // 补上 workflow1 需要的额外字段（用默认值）
  if (!formData.has("发布频率")) {
    formData.append("发布频率", "每天一集");
  }
  if (!formData.has("朗读声音")) {
    formData.append("朗读声音", "晓墨-XiaomoNeural（推荐，支持角色切换）");
  }

  try {
    const res = await fetch(webhookUrl, {
      method: "POST",
      body: formData,
    });

    const text = await res.text();

    if (!res.ok) {
      return NextResponse.json(
        { error: "上传失败", detail: text },
        { status: res.status }
      );
    }

    // 尝试解析为 JSON
    try {
      const data = JSON.parse(text);
      return NextResponse.json(data);
    } catch {
      // n8n 返回纯文本，尝试提取 book_id
      const bookIdMatch = text.match(/book_\d+/);
      return NextResponse.json({
        book_id: bookIdMatch ? bookIdMatch[0] : "unknown",
        message: text,
      });
    }
  } catch (err) {
    return NextResponse.json(
      { error: "无法连接到服务器", detail: String(err) },
      { status: 502 }
    );
  }
}
