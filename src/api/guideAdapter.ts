import type {
  ApiFeedbackReceipt,
  ApiFeedbackRequest,
  ApiGuideDetail,
  ApiGuidePage,
  ApiGuideSummary,
} from '../types/guideApi';
import type {
  CampusGuide,
  CampusGuideSummary,
  FeedbackReceipt,
  FeedbackRequest,
  GuideListResponse,
} from '../types';

export function mapGuideSummary(summary: ApiGuideSummary): CampusGuideSummary {
  return {
    id: summary.id,
    title: summary.title,
    category: summary.category,
    summary: summary.summary,
    location: summary.location,
    officeHours: summary.office_hours,
    status: summary.status,
  };
}

export function mapGuideDetail(detail: ApiGuideDetail): CampusGuide {
  return {
    ...mapGuideSummary(detail),
    materials: detail.materials,
    steps: detail.steps,
    contact: detail.contact,
    sourceName: detail.source_name,
    sourceUrl: detail.source_url,
    lastVerifiedAt: detail.last_verified_at,
    sourceReferences: detail.source_references.map((source) => ({
      title: source.title,
      url: source.url,
      updatedAt: source.updated_at,
      section: source.section,
      lineStart: source.line_start,
      lineEnd: source.line_end,
    })),
    tags: detail.tags,
  };
}

export function mapGuidePage(page: ApiGuidePage): GuideListResponse {
  return {
    success: true,
    data: page.items.map(mapGuideSummary),
    total: page.total,
    limit: page.limit,
    offset: page.offset,
  };
}

export function mapFeedbackRequest(
  request: FeedbackRequest,
): ApiFeedbackRequest {
  return {
    submission_id: request.submissionId,
    type: request.type,
    satisfaction: request.satisfaction,
    content: request.content,
    contact: request.contact,
    ...(request.guideId ? { guide_id: request.guideId } : {}),
  };
}

export function mapFeedbackReceipt(
  receipt: ApiFeedbackReceipt,
): FeedbackReceipt {
  return {
    id: receipt.id,
    submittedAt: receipt.submitted_at,
  };
}
