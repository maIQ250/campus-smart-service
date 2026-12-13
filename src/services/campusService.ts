import { mockCampusApi } from './mockCampusApi';
import type {
  AIAnswer,
  ApiResponse,
  CampusGuide,
  FeedbackFormData,
  FeedbackSubmission,
  GuideFilters,
} from '../types';

const API_MODE = import.meta.env.VITE_API_MODE ?? 'mock';
const API_BASE_URL = (
  import.meta.env.VITE_CAMPUS_API_BASE_URL ?? '/api'
).replace(/\/$/, '');

async function request<T>(
  path: string,
  init?: RequestInit,
): Promise<ApiResponse<T>> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`校园服务请求失败（HTTP ${response.status}）`);
  }

  return (await response.json()) as ApiResponse<T>;
}

function isLiveApi(): boolean {
  return API_MODE === 'live';
}

export async function getGuides(
  filters: GuideFilters = {},
): Promise<ApiResponse<CampusGuide[]>> {
  if (!isLiveApi()) {
    return mockCampusApi.getGuides(filters);
  }

  const params = new URLSearchParams();

  if (filters.keyword?.trim()) {
    params.set('keyword', filters.keyword.trim());
  }
  if (filters.category) {
    params.set('category', filters.category);
  }

  const query = params.size > 0 ? `?${params.toString()}` : '';
  return request<CampusGuide[]>(`/guides${query}`);
}

export async function getGuideById(
  id: string,
): Promise<ApiResponse<CampusGuide | null>> {
  if (!isLiveApi()) {
    return mockCampusApi.getGuideById(id);
  }

  return request<CampusGuide | null>(`/guides/${encodeURIComponent(id)}`);
}

export async function searchGuides(
  keyword: string,
): Promise<ApiResponse<CampusGuide[]>> {
  if (!isLiveApi()) {
    return mockCampusApi.searchGuides(keyword);
  }

  const params = new URLSearchParams({ keyword: keyword.trim() });
  return request<CampusGuide[]>(`/guides/search?${params.toString()}`);
}

export async function getAIAnswer(
  question: string,
): Promise<ApiResponse<AIAnswer>> {
  if (!isLiveApi()) {
    return mockCampusApi.getAIAnswer(question);
  }

  return request<AIAnswer>('/ai/answer', {
    method: 'POST',
    body: JSON.stringify({ question }),
  });
}

export async function submitFeedback(
  feedback: FeedbackFormData,
): Promise<ApiResponse<FeedbackSubmission>> {
  if (!isLiveApi()) {
    return mockCampusApi.submitFeedback(feedback);
  }

  return request<FeedbackSubmission>('/feedback', {
    method: 'POST',
    body: JSON.stringify(feedback),
  });
}
