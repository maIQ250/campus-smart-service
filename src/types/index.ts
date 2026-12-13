import type { ApiGuideCategory } from './guideApi';

export type GuideStatus = 'verified' | 'needs-review';
export type GuideCategory = ApiGuideCategory;

export type ServiceCategoryId = GuideCategory;

export interface SourceReference {
  title: string;
  url: string | null;
  updatedAt: string | null;
  section?: string | null;
  lineStart?: number | null;
  lineEnd?: number | null;
}

export interface CampusGuideSummary {
  id: string;
  title: string;
  category: GuideCategory;
  summary: string;
  location: string | null;
  officeHours: string | null;
  status: GuideStatus;
}

export interface CampusGuide extends CampusGuideSummary {
  materials: string[];
  steps: string[];
  contact: string | null;
  sourceName: string;
  sourceUrl: string | null;
  lastVerifiedAt: string | null;
  sourceReferences: SourceReference[];
  tags: string[];
}

export interface ServiceCategory {
  id: ServiceCategoryId;
  name: string;
  description: string;
  icon: 'graduation-cap' | 'library' | 'coffee' | 'calendar-heart' | 'sparkles';
  accent: string;
}

export type ChatRole = 'user' | 'assistant';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  timestamp: string;
  relatedGuides: CampusGuide[];
  sources?: SourceReference[];
  isDemo?: boolean;
}

export interface QuickQuestion {
  id: string;
  question: string;
  guideId?: string;
}

export interface GuideFilters {
  keyword?: string;
  category?: GuideCategory;
  limit?: number;
  offset?: number;
}

export interface GuideListResponse extends ApiResponse<CampusGuideSummary[]> {
  total: number;
  limit: number;
  offset: number;
}

export interface AIAnswer {
  content: string;
  relatedGuides: CampusGuide[];
  sources: SourceReference[];
  matched: boolean;
}

export type FeedbackType = 'content-issue' | 'feature-suggestion' | 'experience';

export interface FeedbackFormData {
  type: FeedbackType;
  satisfaction: number;
  content: string;
  contact: string;
}

export interface FeedbackRequest extends Omit<FeedbackFormData, 'contact'> {
  submissionId: string;
  contact: string | null;
  guideId?: string | null;
}

export interface FeedbackReceipt {
  id: string;
  submittedAt: string;
}

export interface FeedbackSubmission extends FeedbackRequest, FeedbackReceipt {}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}
