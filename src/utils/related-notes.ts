import { getEntries, type CollectionEntry } from 'astro:content';

export interface RelatedNote {
  url: string;
  title: string;
  description?: string;
  level?: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
}

const base = import.meta.env.BASE_URL.replace(/\/$/, '');

export function toDocUrl(id: string): string {
  return `${base}/${id.replace(/^\/|\/$/g, '')}/`;
}

export async function getRelatedNotes(
  entry: CollectionEntry<'docs'> | undefined,
): Promise<RelatedNote[]> {
  const relatedRefs = entry?.data?.related ?? [];
  if (relatedRefs.length === 0) return [];

  const entries = await getEntries(relatedRefs);
  return entries.map((item) => ({
    url: toDocUrl(item.id),
    title: item.data.title,
    description: item.data.description,
    level: item.data.level,
  }));
}
