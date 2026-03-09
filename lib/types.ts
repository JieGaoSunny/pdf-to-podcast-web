export interface Episode {
  chapter_number: number;
  chapter_title: string;
  status: "pending" | "published";
  audio_url: string | null;
}

export interface BookStatus {
  book_id: string;
  book_name: string;
  total_chapters: number;
  published_chapters: number;
  episodes: Episode[];
}
