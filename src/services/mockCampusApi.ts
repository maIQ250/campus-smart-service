import { guideCategoryLabels } from '../data/serviceCategories';
import { mockGuides } from '../data/mockGuides';
import { feedbackConflict } from './../api/contract/fixtures';
import { ApiHttpError } from '../api/errors';
import type {
  AIAnswer,
  ApiResponse,
  CampusGuide,
  CampusGuideSummary,
  FeedbackReceipt,
  FeedbackRequest,
  FeedbackSubmission,
  GuideFilters,
  GuideListResponse,
} from '../types';

const FEEDBACK_STORAGE_KEY = 'campus-service-demo-feedback';

function delay(duration = 450): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, duration);
  });
}

function includesKeyword(guide: CampusGuide, keyword: string): boolean {
  const searchable = [
    guide.title,
    guide.summary,
    guideCategoryLabels[guide.category],
    ...(guide.tags ?? []),
    ...guide.materials,
    ...guide.steps,
  ]
    .join(' ')
    .toLocaleLowerCase('zh-CN');

  return searchable.includes(keyword.trim().toLocaleLowerCase('zh-CN'));
}

function filterGuideList(filters: GuideFilters): CampusGuide[] {
  return mockGuides.filter((guide) => {
    const categoryMatches =
      filters.category === undefined || guide.category === filters.category;
    const keywordMatches =
      filters.keyword === undefined ||
      filters.keyword.trim() === '' ||
      includesKeyword(guide, filters.keyword);

    return categoryMatches && keywordMatches;
  });
}

function toGuideSummary(guide: CampusGuide): CampusGuideSummary {
  return {
    id: guide.id,
    title: guide.title,
    category: guide.category,
    summary: guide.summary,
    location: guide.location,
    officeHours: guide.officeHours,
    status: guide.status,
  };
}

function createGuidePage(filters: GuideFilters): GuideListResponse {
  const filtered = filterGuideList(filters);
  const limit = Math.min(Math.max(filters.limit ?? 20, 1), 100);
  const offset = Math.max(filters.offset ?? 0, 0);

  return {
    success: true,
    data: filtered
      .slice(offset, offset + limit)
      .map(toGuideSummary),
    total: filtered.length,
    limit,
    offset,
  };
}

function scoreGuide(question: string, guide: CampusGuide): number {
  const normalized = question.toLocaleLowerCase('zh-CN');
  const directTerms = [
    guide.title,
    guideCategoryLabels[guide.category],
    ...(guide.tags ?? []),
  ];

  return directTerms.reduce((score, term) => {
    if (!term) {
      return score;
    }

    if (normalized.includes(term.toLocaleLowerCase('zh-CN'))) {
      return score + term.length * 2;
    }

    return score;
  }, 0);
}

function createDemoAnswer(question: string): AIAnswer {
  const ranked = mockGuides
    .map((guide) => ({ guide, score: scoreGuide(question, guide) }))
    .filter((entry) => entry.score > 0)
    .sort((left, right) => right.score - left.score);

  const relatedGuides = ranked.slice(0, 3).map((entry) => entry.guide);

  if (relatedGuides.length === 0) {
    return {
      content:
        '暂时没有找到与这个问题直接匹配的演示条目。当前资料库尚未接入学校官方数据，建议换用“成绩、学籍、图书馆、校园卡、新生报到”等关键词，或前往办事指南继续查找。',
      relatedGuides: [],
      sources: [],
      matched: false,
    };
  }

  const primary = relatedGuides[0];
  const extraTitles = relatedGuides
    .slice(1)
    .map((guide) => guide.title)
    .join('、');

  return {
    content: [
      `根据本地演示条目，“${primary.title}”可能与你的问题相关。`,
      '当前资料没有足够的官方依据确认具体办理时间、地点和材料，因此这些字段均标记为“待核实”。',
      extraTitles ? `你也可以继续查看：${extraTitles}。` : '',
    ]
      .filter(Boolean)
      .join('\n\n'),
    relatedGuides,
    sources: [
      {
        title: primary.sourceName,
        url: primary.sourceUrl,
        updatedAt: primary.lastVerifiedAt,
      },
    ],
    matched: true,
  };
}

function readFeedback(): FeedbackSubmission[] {
  const stored = window.localStorage.getItem(FEEDBACK_STORAGE_KEY);

  if (!stored) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(stored);
    return Array.isArray(parsed)
      ? (parsed as FeedbackSubmission[]).filter(
          (item) => typeof item.submissionId === 'string',
        )
      : [];
  } catch {
    return [];
  }
}

export const mockCampusApi = {
  async getGuides(filters: GuideFilters = {}): Promise<GuideListResponse> {
    await delay();
    return createGuidePage(filters);
  },

  async getGuideById(id: string): Promise<ApiResponse<CampusGuide | null>> {
    await delay(300);
    return {
      success: true,
      data: mockGuides.find((guide) => guide.id === id) ?? null,
    };
  },

  async searchGuides(keyword: string): Promise<ApiResponse<CampusGuide[]>> {
    await delay(350);
    return {
      success: true,
      data: filterGuideList({ keyword }),
    };
  },

  async getAIAnswer(question: string): Promise<ApiResponse<AIAnswer>> {
    await delay(850);
    return {
      success: true,
      data: createDemoAnswer(question),
    };
  },

  async submitFeedback(
    request: FeedbackRequest,
  ): Promise<ApiResponse<FeedbackReceipt>> {
    await delay(650);
    const previous = readFeedback();
    const existing = previous.find(
      (item) => item.submissionId === request.submissionId,
    );

    if (existing) {
      const isSame =
        existing.type === request.type &&
        existing.satisfaction === request.satisfaction &&
        existing.content === request.content &&
        existing.contact === request.contact &&
        existing.guideId === request.guideId;

      if (!isSame) {
        throw new ApiHttpError(409, {
          ...feedbackConflict,
          request_id: crypto.randomUUID(),
        });
      }

      return {
        success: true,
        data: { id: existing.id, submittedAt: existing.submittedAt },
        message: '已返回原提交回执。',
      };
    }

    const submission: FeedbackSubmission = {
      ...request,
      id: crypto.randomUUID(),
      submittedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(
      FEEDBACK_STORAGE_KEY,
      JSON.stringify([submission, ...previous]),
    );

    return {
      success: true,
      data: { id: submission.id, submittedAt: submission.submittedAt },
      message: '反馈已在本地保存。',
    };
  },
};
