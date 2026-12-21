export const CATEGORY_LABELS: Record<string, string> = {
  'sentence-basics': 'Sentence Basics',
  questions: 'Questions',
  'verbs-and-aspect': 'Verbs & Aspect',
  conjunctions: 'Conjunctions',
  'adjectives-and-comparisons': 'Adjectives & Comparisons',
  'emotions-and-feelings': 'Emotions & Feelings',
  'nouns-and-pronouns': 'Nouns & Pronouns',
  'conversation-and-particles': 'Conversation & Particles',
};

export function getCategoryMeta(id: string): {
  categoryId: string;
  categoryLabel: string;
} {
  const categoryId = id.replace(/^\/|\/$/g, '').split('/')[0] ?? '';
  const categoryLabel =
    CATEGORY_LABELS[categoryId] ??
    categoryId.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  return { categoryId, categoryLabel };
}
