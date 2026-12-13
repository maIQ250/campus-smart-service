import { mockCampusApi } from './mockCampusApi';
import type {
  ApiResponse,
  CampusGuide,
  FeedbackFormData,
  FeedbackSubmission,
  GuideFilters,
} from '../types';

export async function getGuides(
  filters: GuideFilters = {},
): Promise<ApiResponse<CampusGuide[]>> {
  return mockCampusApi.getGuides(filters);
}

export async function getGuideById(
  id: string,
): Promise<ApiResponse<CampusGuide | null>> {
  return mockCampusApi.getGuideById(id);
}

export async function searchGuides(
  keyword: string,
): Promise<ApiResponse<CampusGuide[]>> {
  return mockCampusApi.searchGuides(keyword);
}

export async function submitFeedback(
  feedback: FeedbackFormData,
): Promise<ApiResponse<FeedbackSubmission>> {
  return mockCampusApi.submitFeedback(feedback);
}
