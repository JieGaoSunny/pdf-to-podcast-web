"use client";

import { useState, FormEvent } from "react";

export default function UploadForm({
  onUploaded,
}: {
  onUploaded: (bookId: string) => void;
}) {
  const [bookName, setBookName] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [dragOver, setDragOver] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!file || !bookName.trim()) return;

    setLoading(true);
    setError("");

    const formData = new FormData();
    formData.append("书名", bookName.trim());
    formData.append("PDF文件", file);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.detail || "上传失败");

      if (data.book_id) {
        onUploaded(data.book_id);
      } else {
        throw new Error("未获取到 book_id");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "上传失败，请重试");
    } finally {
      setLoading(false);
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped?.type === "application/pdf") {
      setFile(dropped);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-lg space-y-6">
      {/* 书名输入 */}
      <div>
        <label className="block text-sm text-[var(--muted)] mb-2">
          书名
        </label>
        <input
          type="text"
          value={bookName}
          onChange={(e) => setBookName(e.target.value)}
          placeholder="请输入书名"
          required
          className="w-full px-4 py-3 bg-[var(--card)] border border-[var(--border)] rounded-xl text-[var(--foreground)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)] transition-colors"
        />
      </div>

      {/* PDF 拖拽上传区域 */}
      <div>
        <label className="block text-sm text-[var(--muted)] mb-2">
          PDF 文件
        </label>
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => document.getElementById("pdf-input")?.click()}
          className={`w-full p-8 border-2 border-dashed rounded-xl text-center cursor-pointer transition-colors ${
            dragOver
              ? "border-[var(--accent)] bg-[var(--accent)]/5"
              : file
              ? "border-[var(--accent)]/50 bg-[var(--card)]"
              : "border-[var(--border)] bg-[var(--card)] hover:border-[var(--muted)]"
          }`}
        >
          {file ? (
            <div>
              <p className="text-[var(--foreground)] font-medium">
                {file.name}
              </p>
              <p className="text-sm text-[var(--muted)] mt-1">
                {(file.size / 1024 / 1024).toFixed(1)} MB
              </p>
            </div>
          ) : (
            <div>
              <p className="text-[var(--muted)]">
                拖放 PDF 文件到这里，或点击选择
              </p>
              <p className="text-sm text-[var(--muted)]/60 mt-1">
                仅支持 .pdf 格式
              </p>
            </div>
          )}
          <input
            id="pdf-input"
            type="file"
            accept=".pdf"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="hidden"
          />
        </div>
      </div>

      {error && (
        <p className="text-red-400 text-sm">{error}</p>
      )}

      {/* 提交按钮 */}
      <button
        type="submit"
        disabled={loading || !file || !bookName.trim()}
        className="w-full py-3 px-6 bg-[var(--accent)] text-[var(--background)] rounded-xl font-semibold hover:bg-[var(--accent-hover)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? "上传中..." : "开始生成播客"}
      </button>
    </form>
  );
}
