export const CATEGORY_LABELS: Record<string, string> = {
  'getting-started': 'Getting Started',
  'learning-progression': 'Learning Journey',
  'sentence-basics': 'Sentence Basics',
  'people-pronouns-and-ownership': 'People, Pronouns & Ownership',
  'asking-questions': 'Asking Questions',
  'counting-and-amounts': 'Counting & Amounts',
  'ability-and-possibility': 'Ability & Possibility',
  'actions-and-tenses': 'Actions & Tenses',
  'direction-and-placement': 'Direction & Placement',
  'comparisons-and-degree': 'Comparisons & Degree',
  'time-and-duration': 'Time & Duration',
  'sequencing-events': 'Sequencing Events',
  'connecting-ideas-and-conjunctions': 'Connecting Ideas & Conjunctions',
  'emotions-and-feelings': 'Emotions & Feelings',
  'suggestions-advice-and-requests': 'Suggestions, Advice & Requests',
  'tone-emphasis-and-reactions': 'Tone, Emphasis & Reactions',
  'explaining-and-framing-ideas': 'Explaining & Framing Ideas',
};

export function isGrammarNoteId(id: string): boolean {
  const normalized = id.replace(/^\/|\/$/g, '');
  return (
    Boolean(normalized) &&
    normalized !== 'index' &&
    normalized !== 'contributing' &&
    normalized !== 'acknowledgments' &&
    normalized !== 'learning-progression' &&
    !normalized.startsWith('getting-started/') &&
    !normalized.startsWith('learning-progression/')
  );
}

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
