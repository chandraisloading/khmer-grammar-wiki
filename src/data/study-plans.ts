import type { CollectionEntry } from 'astro:content';
import { getCategoryMeta, isGrammarNoteId } from '../utils/categories';

export type StudyLevel = 'A1' | 'A2' | 'B1' | 'B2';

export const STUDY_LEVEL_ORDER: StudyLevel[] = ['A1', 'A2', 'B1', 'B2'];

export const STUDY_LEVEL_TITLES: Record<StudyLevel, string> = {
  A1: 'Level A1: Foundational',
  A2: 'Level A2: Beginner',
  B1: 'Level B1: Intermediate',
  B2: 'Level B2: Upper-Intermediate',
};

export interface LessonNavLink {
  title: string;
  href: string;
  level?: StudyLevel;
  kind: 'lesson' | 'overview' | 'guide';
}

export interface LevelSectionLink {
  level: StudyLevel;
  levelTitle: string;
  stageTitle: string | null;
  href: string;
}

export interface LessonNavigation {
  section: LevelSectionLink | null;
  prev: LessonNavLink | null;
  next: LessonNavLink | null;
  ariaLabel?: string;
}

export interface StudyStageConfig {
  id: string;
  title: string;
  slugs: string[];
}

export interface StudyPlanItem {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  categoryLabel: string;
  href: string;
  searchBlob: string;
}

export interface ResolvedStudyStage {
  id: string;
  title: string;
  items: StudyPlanItem[];
}

export interface ResolvedLevelStudyPlan {
  level: StudyLevel;
  stages: ResolvedStudyStage[];
  unassigned: StudyPlanItem[];
  totalNotes: number;
}

export const STUDY_PLANS: Record<StudyLevel, StudyStageConfig[]> = {
  A1: [
    {
      id: 'first-sentences',
      title: '1. First sentences',
      slugs: [
        'sentence-basics/word-order',
        'people-pronouns-and-ownership/personal-pronouns-knhom-kuot',
        'people-pronouns-and-ownership/titles-bong-oun',
        'sentence-basics/polite-yes-jaa-baat',
        'sentence-basics/saying-no-te-ot-te',
        'sentence-basics/negation-te',
        'sentence-basics/to-be-keu-jea',
        'direction-and-placement/at-in-location-neuv',
        'direction-and-placement/this-and-that-nih-nuh',
      ],
    },
    {
      id: 'asking-questions',
      title: '2. Asking questions',
      slugs: [
        'asking-questions/question-ot',
        'asking-questions/what-ey-vs-mech',
        'asking-questions/who-neak-naa',
        'asking-questions/where-neuv-naa',
        'asking-questions/how-to-do-mech',
        'asking-questions/how-many-pon-maan',
        'asking-questions/when-pel-naa-kal-naa',
        'asking-questions/why-mech-baan-haet-ey',
        'asking-questions/which-naa',
      ],
    },
    {
      id: 'describing-your-world',
      title: '3. Describing your world',
      slugs: [
        'people-pronouns-and-ownership/possession-ro-boh',
        'people-pronouns-and-ownership/with-someone-jea-muoy',
        'direction-and-placement/here-and-there-tii-nih-tii-nuh',
        'direction-and-placement/object-placement-neuv',
        'emotions-and-feelings/common-emotion-words',
        'comparisons-and-degree/very-nah-men-ten',
        'comparisons-and-degree/too-much-pek',
        'counting-and-amounts/a-little-bon-tich-vs-tich-tich',
        'counting-and-amounts/a-lot-jreun',
      ],
    },
    {
      id: 'in-the-moment',
      title: '4. In the moment',
      slugs: [
        'time-and-duration/now-ey-leuv',
        'time-and-duration/a-moment-muoy-phlet',
        'actions-and-tenses/progressive-kom-pong',
        'actions-and-tenses/completed-haeuy',
        'actions-and-tenses/not-yet-ot-tuoan',
      ],
    },
    {
      id: 'getting-things-done',
      title: '5. Getting things done',
      slugs: [
        'suggestions-advice-and-requests/polite-please-som',
        'suggestions-advice-and-requests/dont-kom',
        'suggestions-advice-and-requests/lets-go-tawh',
        'ability-and-possibility/need-trov-kaa',
        'ability-and-possibility/must-have-to-trov-tae',
        'ability-and-possibility/know-how-to-jeh',
        'ability-and-possibility/can-do-aach-baan',
      ],
    },
    {
      id: 'connecting-ideas',
      title: '6. Connecting ideas',
      slugs: [
        'connecting-ideas-and-conjunctions/and-neung-vs-haeuy',
        'connecting-ideas-and-conjunctions/and-then-haeuy',
        'connecting-ideas-and-conjunctions/or-reu-kaw',
        'connecting-ideas-and-conjunctions/but-pon-tae',
        'connecting-ideas-and-conjunctions/because-pii-proah',
      ],
    },
  ],

  A2: [
    {
      id: 'around-town',
      title: '1. Around town',
      slugs: [
        'counting-and-amounts/common-classifiers',
        'counting-and-amounts/some-khlah',
        'counting-and-amounts/a-few-pii-bey',
        'counting-and-amounts/more-again-teat',
        'counting-and-amounts/only-tae-te',
        'counting-and-amounts/only-small-amount-tae-quantity-te',
        'direction-and-placement/direction-maok-vs-teuv',
        'direction-and-placement/back-returning-vinh',
        'direction-and-placement/go-back-come-back-tro-lop',
        'direction-and-placement/in-and-out-jol-jenh',
        'direction-and-placement/moving-items-direction',
        'direction-and-placement/on-via-through-taam',
      ],
    },
    {
      id: 'comparing-things',
      title: '2. Comparing things',
      slugs: [
        'comparisons-and-degree/comparisons-jeang',
        'comparisons-and-degree/like-doech',
        'comparisons-and-degree/same-similar-different-knea',
        'comparisons-and-degree/other-another-phseng',
        'comparisons-and-degree/not-really-not-very-ot-seuv-min-seuv',
        'people-pronouns-and-ownership/each-other-together-knea',
        'people-pronouns-and-ownership/alone-vs-myself-m-neak-aeng-vs-khluon-aeng',
        'people-pronouns-and-ownership/for-som-rap',
        'emotions-and-feelings/emotional-states-with-objects',
        'emotions-and-feelings/afraid-to-do-ot-hean',
      ],
    },
    {
      id: 'talking-about-the-past',
      title: '3. Talking about the past',
      slugs: [
        'actions-and-tenses/didnt-do-ot-baan',
        'actions-and-tenses/just-completed-teup',
        'actions-and-tenses/finished-already-ruoch-haeuy',
        'actions-and-tenses/still-neuv-ta',
        'actions-and-tenses/about-to-jet',
        'actions-and-tenses/have-ever-used-to-thloap',
        'actions-and-tenses/all-gone-out-of-auh',
      ],
    },
    {
      id: 'daily-routines',
      title: '4. Daily routines',
      slugs: [
        'time-and-duration/times-of-day-pel',
        'time-and-duration/recent-past-time-minh',
        'time-and-duration/before-in-the-past-pii-mun',
        'time-and-duration/ago-the-other-day-mun',
        'time-and-duration/later-after-kraoy',
        'time-and-duration/early-and-late-leun-yeut',
        'time-and-duration/number-of-times-dong',
        'time-and-duration/whole-time-ro-hoat',
        'time-and-duration/frequency-of-events',
        'sequencing-events/before-mun-pel',
      ],
    },
    {
      id: 'figuring-things-out',
      title: '5. Figuring things out',
      slugs: [
        'ability-and-possibility/can-you-baan-ot',
        'ability-and-possibility/couldnt-cant-ot-baan',
        'ability-and-possibility/dont-need-to-ot-bach-min-bach',
        'ability-and-possibility/about-probably-pro-hael',
        'asking-questions/how-is-it-mech-dae',
        'asking-questions/how-did-it-go-mech-haeuy',
        'asking-questions/when-ang-kal-pel-naa',
        'asking-questions/confirmation-men',
      ],
    },
    {
      id: 'natural-conversations',
      title: '6. Natural conversations',
      slugs: [
        'connecting-ideas-and-conjunctions/if-baeu-sen-jea',
        'connecting-ideas-and-conjunctions/in-order-to-daeum-bey',
        'connecting-ideas-and-conjunctions/so-therefore-an-jung',
        'explaining-and-framing-ideas/like-this-like-that-an-jeh-an-jung',
        'suggestions-advice-and-requests/encouragement-teuv',
        'suggestions-advice-and-requests/while-at-it-phong',
        'tone-emphasis-and-reactions/agreement-nung-haeuy',
        'tone-emphasis-and-reactions/what-about-joh',
      ],
    },
  ],

  B1: [
    {
      id: 'telling-stories',
      title: '1. Telling stories',
      slugs: [
        'sequencing-events/first-sin-vs-mun',
        'sequencing-events/preferred-sequence-haeuy-jam',
        'sequencing-events/strict-sequence-haeuy-baan',
        'sequencing-events/first-time-tii-muoy-dom-boung',
        'sequencing-events/originally-at-first-dom-boung',
        'sequencing-events/first-step-dom-boung',
        'sequencing-events/next-after-bon-toap-maok-vs-bon-toap-pii',
        'sequencing-events/later-on-kraoy-maok',
        'direction-and-placement/follow-afterward-taam-kraoy',
      ],
    },
    {
      id: 'change-over-time',
      title: '2. Change over time',
      slugs: [
        'time-and-duration/when-in-the-past-neuv',
        'time-and-duration/since-tang-pii',
        'time-and-duration/duration-for-how-long-baan-haeuy',
        'time-and-duration/whole-time-period-pinh',
        'comparisons-and-degree/degree-extent-pon-naa',
        'comparisons-and-degree/this-much-that-much-pon-neh-pon-nung',
        'comparisons-and-degree/even-more-kan-tae',
        'comparisons-and-degree/more-and-more-teuv',
        'counting-and-amounts/at-least-yang-tich',
        'counting-and-amounts/including-teang',
      ],
    },
    {
      id: 'connecting-the-dots',
      title: '3. Connecting the dots',
      slugs: [
        'explaining-and-framing-ideas/the-one-who-neak-dael',
        'explaining-and-framing-ideas/that-in-context-nung',
        'explaining-and-framing-ideas/about-om-pii',
        'explaining-and-framing-ideas/about-matter-situation-reung',
        'explaining-and-framing-ideas/besides-outside-of-kraov-pii',
        'explaining-and-framing-ideas/because-of-blame-maok-pii',
        'explaining-and-framing-ideas/thats-why-an-jung-baan',
        'connecting-ideas-and-conjunctions/as-long-as-aoy-ta',
      ],
    },
    {
      id: 'giving-advice',
      title: '4. Giving advice',
      slugs: [
        'suggestions-advice-and-requests/having-someone-do-aoy',
        'suggestions-advice-and-requests/letting-allowing-aoy',
        'suggestions-advice-and-requests/recommendations-aoy',
        'suggestions-advice-and-requests/friendly-okay-naa',
      ],
    },
    {
      id: 'everyday-check-ins',
      title: '5. Everyday check-ins',
      slugs: [
        'actions-and-tenses/did-you-get-to-baan-ot',
        'actions-and-tenses/by-any-chance-mean-ot',
        'asking-questions/some-expecting-a-list-khlah',
        'ability-and-possibility/possibility-might-aach',
        'ability-and-possibility/prone-to-ngeay',
        'actions-and-tenses/work-hard-try-hard-khom',
      ],
    },
    {
      id: 'real-life-reactions',
      title: '6. Real-life reactions',
      slugs: [
        'emotions-and-feelings/how-you-felt-mean-aa-rom',
        'emotions-and-feelings/happy-glad-that-dael-baan',
        'emotions-and-feelings/afraid-that-khlaach-thaa',
        'tone-emphasis-and-reactions/just-merely-kroan-tae-te',
        'tone-emphasis-and-reactions/almost-close-call-bih',
        'tone-emphasis-and-reactions/emphasis-mong',
        'tone-emphasis-and-reactions/not-at-all-sawh',
        'tone-emphasis-and-reactions/conversational-an-jung',
      ],
    },
  ],

  B2: [
    {
      id: 'weighing-both-sides',
      title: '1. Weighing both sides',
      slugs: [
        'connecting-ideas-and-conjunctions/although-men-pon-tae',
        'connecting-ideas-and-conjunctions/even-if-still-kaw-daoy',
        'connecting-ideas-and-conjunctions/no-matter-kaw',
        'connecting-ideas-and-conjunctions/in-case-ka-ra-ney',
      ],
    },
    {
      id: 'guiding-discussions',
      title: '2. Guiding discussions',
      slugs: [
        'explaining-and-framing-ideas/introducing-idea-keu',
        'explaining-and-framing-ideas/doesnt-matter-ot-som-khan-te',
        'explaining-and-framing-ideas/the-thing-that-reung-ro-boh-ey',
        'explaining-and-framing-ideas/asking-about-points-trong-naa',
        'asking-questions/what-using-mech',
        'sequencing-events/then-when-twist-dol-ta-pel',
      ],
    },
    {
      id: 'natural-phrasing',
      title: '3. Natural phrasing',
      slugs: [
        'actions-and-tenses/action-and-result',
        'ability-and-possibility/able-to-manage-kaeut',
        'time-and-duration/havent-in-a-long-time-khaan-yuu',
      ],
    },
    {
      id: 'between-the-lines',
      title: '4. Between the lines',
      slugs: [
        'tone-emphasis-and-reactions/confirmation-ta',
        'tone-emphasis-and-reactions/frustration-meh',
        'tone-emphasis-and-reactions/hesitance-but-kaw-pon-tae',
        'emotions-and-feelings/feelings-for-someone-jom-nuoh',
      ],
    },
  ],
};

const base = import.meta.env.BASE_URL.replace(/\/$/, '');
const toDocUrl = (id: string) => `${base}/${id.replace(/^\/|\/$/g, '')}/`;
const toLevelOverviewUrl = (level: StudyLevel) =>
  `${base}/learning-progression/${level.toLowerCase()}/`;
const sortKey = (title: string) => title.replace(/^['"`“”‘’]+/, '').toLowerCase();

export function toHeadingSlug(heading: string): string {
  return heading
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-');
}

function isStudyLevel(level: string | undefined): level is StudyLevel {
  return Boolean(level && STUDY_LEVEL_ORDER.includes(level as StudyLevel));
}

function extractH2HeadingSlugs(body: string | undefined): Set<string> | null {
  if (!body) return null;
  const slugs = new Set<string>();
  for (const match of body.matchAll(/^##\s+(.+)$/gm)) {
    const rawHeading = match[1]?.trim();
    if (rawHeading) {
      slugs.add(toHeadingSlug(rawHeading));
    }
  }
  return slugs;
}

function toStudyPlanItem(entry: CollectionEntry<'docs'>): StudyPlanItem {
  const { categoryId, categoryLabel } = getCategoryMeta(entry.id);
  const description = entry.data.description ?? '';
  const romanList = entry.data.romanization ?? [];
  const tags = entry.data.tags ?? [];

  return {
    id: entry.id,
    title: entry.data.title,
    description,
    categoryId,
    categoryLabel,
    href: toDocUrl(entry.id),
    searchBlob: [
      entry.data.title,
      entry.data.khmer ?? '',
      ...romanList,
      description,
      categoryLabel,
      ...tags,
    ]
      .join(' ')
      .toLowerCase(),
  };
}

const warnedLevels = new Set<StudyLevel>();

export function resolveLevelStudyPlan(
  level: StudyLevel,
  allDocs: CollectionEntry<'docs'>[],
): ResolvedLevelStudyPlan {
  const levelDocs = allDocs.filter(
    (entry) => isGrammarNoteId(entry.id) && entry.data.level === level,
  );
  const docById = new Map(allDocs.map((entry) => [entry.id.replace(/^\/|\/$/g, ''), entry]));
  const assignedIds = new Set<string>();
  const shouldWarn = !warnedLevels.has(level);
  warnedLevels.add(level);

  const levelPageSlug = `learning-progression/${level.toLowerCase()}`;
  const levelPageHeadingSlugs = shouldWarn
    ? extractH2HeadingSlugs(docById.get(levelPageSlug)?.body)
    : null;

  const stages: ResolvedStudyStage[] = STUDY_PLANS[level].map((stageConfig) => {
    if (shouldWarn && levelPageHeadingSlugs) {
      const expectedSlug = toHeadingSlug(stageConfig.title);
      if (!levelPageHeadingSlugs.has(expectedSlug)) {
        console.warn(
          `[study-plans] Section anchor "#${expectedSlug}" for ${level} stage "${stageConfig.title}" not found in "${levelPageSlug}".`,
        );
      }
    }

    const items: StudyPlanItem[] = [];
    for (const rawSlug of stageConfig.slugs) {
      const slug = rawSlug.replace(/^\/|\/$/g, '');
      const entry = docById.get(slug);
      if (!entry) {
        if (shouldWarn) {
          console.warn(
            `[study-plans] Missing doc "${slug}" in ${level} stage "${stageConfig.id}".`,
          );
        }
        continue;
      }
      if (entry.data.level !== level && shouldWarn) {
        console.warn(
          `[study-plans] Level mismatch for "${slug}": expected ${level}, found ${entry.data.level ?? 'none'}.`,
        );
      }
      if (assignedIds.has(slug)) {
        if (shouldWarn) {
          console.warn(
            `[study-plans] Duplicate slug "${slug}" in ${level} stage "${stageConfig.id}".`,
          );
        }
        continue;
      }
      assignedIds.add(slug);
      items.push(toStudyPlanItem(entry));
    }
    return {
      id: stageConfig.id,
      title: stageConfig.title,
      items,
    };
  });

  const unassigned = levelDocs
    .filter((entry) => !assignedIds.has(entry.id.replace(/^\/|\/$/g, '')))
    .map(toStudyPlanItem)
    .sort((a, b) => sortKey(a.title).localeCompare(sortKey(b.title)));

  if (unassigned.length > 0 && shouldWarn) {
    console.warn(
      `[study-plans] ${unassigned.length} ${level} grammar note(s) not assigned to a stage: ${unassigned.map((u) => u.id).join(', ')}`,
    );
  }

  return {
    level,
    stages,
    unassigned,
    totalNotes:
      stages.reduce((sum, stage) => sum + stage.items.length, 0) +
      unassigned.length,
  };
}

export function getLessonNavigation(
  entryId: string,
  allDocs: CollectionEntry<'docs'>[],
): LessonNavigation | null {
  const normalizedId = entryId.replace(/^\/|\/$/g, '');
  if (!isGrammarNoteId(normalizedId)) return null;

  const currentEntry = allDocs.find(
    (doc) => doc.id.replace(/^\/|\/$/g, '') === normalizedId,
  );
  const currentLevel = currentEntry?.data.level;
  if (!isStudyLevel(currentLevel)) return null;

  const ordered: Array<{
    item: StudyPlanItem;
    level: StudyLevel;
    stageTitle: string | null;
    stageAnchor: string | null;
  }> = [];

  for (const level of STUDY_LEVEL_ORDER) {
    const plan = resolveLevelStudyPlan(level, allDocs);
    for (const stage of plan.stages) {
      const stageAnchor = toHeadingSlug(stage.title);
      for (const item of stage.items) {
        ordered.push({ item, level, stageTitle: stage.title, stageAnchor });
      }
    }
    for (const item of plan.unassigned) {
      ordered.push({ item, level, stageTitle: null, stageAnchor: null });
    }
  }

  const currentIndex = ordered.findIndex(
    (entry) => entry.item.id.replace(/^\/|\/$/g, '') === normalizedId,
  );
  if (currentIndex === -1) return null;

  const current = ordered[currentIndex];
  const levelOverviewHref = toLevelOverviewUrl(current.level);

  const section: LevelSectionLink = {
    level: current.level,
    levelTitle: STUDY_LEVEL_TITLES[current.level],
    stageTitle: current.stageTitle,
    href: current.stageAnchor
      ? `${levelOverviewHref}#${current.stageAnchor}`
      : levelOverviewHref,
  };

  const prevEntry = currentIndex > 0 ? ordered[currentIndex - 1] : null;
  const prev: LessonNavLink = prevEntry
    ? {
        title: prevEntry.item.title,
        href: prevEntry.item.href,
        level: prevEntry.level,
        kind: 'lesson',
      }
    : {
        title: STUDY_LEVEL_TITLES[current.level],
        href: levelOverviewHref,
        level: current.level,
        kind: 'overview',
      };

  const nextEntry =
    currentIndex < ordered.length - 1 ? ordered[currentIndex + 1] : null;
  const next: LessonNavLink = nextEntry
    ? {
        title: nextEntry.item.title,
        href: nextEntry.item.href,
        level: nextEntry.level,
        kind: 'lesson',
      }
    : {
        title: STUDY_LEVEL_TITLES[current.level],
        href: levelOverviewHref,
        level: current.level,
        kind: 'overview',
      };

  return { section, prev, next };
}

export function getGettingStartedNavigation(
  entryId: string,
  allDocs: CollectionEntry<'docs'>[],
): LessonNavigation | null {
  const normalizedId = entryId.replace(/^\/|\/$/g, '');
  if (!normalizedId.startsWith('getting-started/')) return null;

  const ordered = allDocs
    .filter((doc) => doc.id.replace(/^\/|\/$/g, '').startsWith('getting-started/'))
    .sort((a, b) => {
      const orderA = a.data.sidebar?.order ?? Number.POSITIVE_INFINITY;
      const orderB = b.data.sidebar?.order ?? Number.POSITIVE_INFINITY;
      if (orderA !== orderB) return orderA - orderB;
      return sortKey(a.data.title).localeCompare(sortKey(b.data.title));
    });

  const currentIndex = ordered.findIndex(
    (doc) => doc.id.replace(/^\/|\/$/g, '') === normalizedId,
  );
  if (currentIndex === -1) return null;

  const prevEntry = currentIndex > 0 ? ordered[currentIndex - 1] : null;
  const prev: LessonNavLink | null = prevEntry
    ? {
        title: prevEntry.data.title,
        href: toDocUrl(prevEntry.id),
        kind: 'guide',
      }
    : null;

  const nextEntry =
    currentIndex < ordered.length - 1 ? ordered[currentIndex + 1] : null;
  const next: LessonNavLink = nextEntry
    ? {
        title: nextEntry.data.title,
        href: toDocUrl(nextEntry.id),
        kind: 'guide',
      }
    : {
        title: STUDY_LEVEL_TITLES.A1,
        href: toLevelOverviewUrl('A1'),
        level: 'A1',
        kind: 'overview',
      };

  return {
    section: null,
    prev,
    next,
    ariaLabel: 'Getting started navigation',
  };
}
