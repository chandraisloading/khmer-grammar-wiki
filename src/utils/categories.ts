export const CATEGORY_LABELS: Record<string, string> = {
  'getting-started': 'Getting started',
  'learning-progression': 'Learning journey',
  'sentence-basics': 'Sentence basics',
  'people-pronouns-and-ownership': 'People, pronouns & ownership',
  'asking-questions': 'Asking questions',
  'counting-and-amounts': 'Counting & amounts',
  'ability-and-possibility': 'Ability & possibility',
  'actions-and-tenses': 'Actions & tenses',
  'direction-and-placement': 'Direction & placement',
  'comparisons-and-degree': 'Comparisons & degree',
  'time-and-duration': 'Time & duration',
  'sequencing-events': 'Sequencing events',
  'connecting-ideas-and-conjunctions': 'Connecting ideas & conjunctions',
  'emotions-and-feelings': 'Emotions & feelings',
  'suggestions-advice-and-requests': 'Suggestions, advice & requests',
  'tone-emphasis-and-reactions': 'Tone, emphasis & reactions',
  'explaining-and-framing-ideas': 'Explaining & framing ideas',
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
