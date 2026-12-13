export type GuideStatus = 'verified' | 'needs-review';

export type GuideCategory =
  | 'academic'
  | 'library'
  | 'campus-life'
  | 'activities'
  | 'new-student';

export type ServiceCategoryId = GuideCategory;

export interface SourceReference {
  title: string;
  url: string;
  updatedAt: string;
}

export interface CampusGuide {
  id: string;
  title: string;
  category: GuideCategory;
  summary: string;
  materials: string[];
  steps: string[];
  location: string;
  officeHours: string;
  contact: string;
  sourceName: string;
  sourceUrl: string;
  lastVerifiedAt: string;
  status: GuideStatus;
  sourceReferences?: SourceReference[];
  tags?: string[];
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

export interface FeedbackSubmission extends FeedbackFormData {
  id: string;
  submittedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}
