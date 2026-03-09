"use client";

import { useState, useEffect, useCallback } from "react";
import UploadForm from "@/components/UploadForm";
import Player from "@/components/Player";
import { BookStatus } from "@/lib/types";

export default function Home() {
  const [bookId, setBookId] = useState<string | null>(null);
  const [book, setBook] = useState<BookStatus | null>(null);

  const fetchStatus = useCallback(async (id: string) => {
    try {
      const res = await fetch(`/api/status/${id}`);
      if (res.ok) {
        const data: BookStatus = await res.json();
        setBook(data);
        return data;
      }
    } catch {
      // 静默失败，下次轮询会重试
    }
    return null;
  }, []);

  // 轮询状态
  useEffect(() => {
    if (!bookId) return;

    fetchStatus(bookId);

    const interval = setInterval(async () => {
      const data = await fetchStatus(bookId);
      if (data && data.published_chapters === data.total_chapters) {
        clearInterval(interval);
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [bookId, fetchStatus]);

  return (
    <main className="min-h-screen flex flex-col items-center px-6 py-16">
      {/* Hero */}
      {!bookId && (
        <div className="w-full max-w-lg text-center mb-12">
          <h1 className="text-4xl font-bold tracking-tight mb-3">
            PDF to Podcast
          </h1>
          <p className="text-[var(--muted)] text-lg">
            上传 PDF，自动生成有声书播客
          </p>
        </div>
      )}

      {!bookId && <UploadForm onUploaded={setBookId} />}

      {bookId && !book && (
        <div className="flex items-center gap-2 text-[var(--muted)]">
          <span className="inline-block w-4 h-4 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
          正在加载...
        </div>
      )}

      {book && (
        <div className="w-full max-w-lg">
          <div className="mb-8">
            <h2 className="text-2xl font-bold tracking-tight mb-2">
              {book.book_name}
            </h2>
            <p className="text-sm text-[var(--muted)]">
              <span className="text-[var(--accent)] font-mono">
                {book.published_chapters}
              </span>
              <span className="mx-1">/</span>
              <span className="font-mono">{book.total_chapters}</span>
              {" "}章节已完成
              {book.published_chapters < book.total_chapters && (
                <span className="inline-block w-3 h-3 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin ml-2 align-middle" />
              )}
            </p>
          </div>
          <Player episodes={book.episodes} />
        </div>
      )}
    </main>
  );
}
