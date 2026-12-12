import type { CollectionEntry } from 'astro:content';

export type SeriesEntry = CollectionEntry<'series'>;
export type ArticleEntry = CollectionEntry<'articulos'>;

export function publishedChapters(series: SeriesEntry, posts: ArticleEntry[]): ArticleEntry[] {
  return posts
    .filter(post => !post.data.draft && post.data.series === series.id)
    .sort((a,b) => (a.data.chapter ?? 0)-(b.data.chapter ?? 0) || a.id.localeCompare(b.id));
}

export function chapterNeighbors(chapters: ArticleEntry[], currentId: string) {
  const index = chapters.findIndex(article => article.id === currentId);
  return { previous: index > 0 ? chapters[index-1] : null, next: index >= 0 ? chapters[index+1] ?? null : null };
}
