import { API_MODE } from '../api/client';
import { ApiHttpError, ApiNetworkError } from '../api/errors';
import {
  mapFeedbackReceipt,
  mapFeedbackRequest,
  mapGuideDetail,
  mapGuidePage,
} from '../api/guideAdapter';
import { studentClient, studentSession } from '../api/student';
import { mockCampusApi } from './mockCampusApi';
import type {
  ApiFeedbackReceipt,
  ApiGuideDetail,
  ApiGuidePage,
} from '../types/guideApi';
import type {
  ApiResponse,
  CampusGuide,
  FeedbackReceipt,
  FeedbackRequest,
  GuideFilters,
  GuideListResponse,
} from '../types';

export { API_MODE };

export async function getGuides(
  filters: GuideFilters = {},
  signal?: AbortSignal,
): Promise<GuideListResponse> {
  if (API_MODE === 'mock') {
    return mockCampusApi.getGuides(filters);
  }

  const params = new URLSearchParams();
  const keyword = filters.keyword?.trim().slice(0, 100);
  const limit = Math.min(Math.max(filters.limit ?? 20, 1), 100);
  const offset = Math.max(filters.offset ?? 0, 0);

  if (keyword) {
    params.set('keyword', keyword);
  }
  if (filters.category) {
    params.set('category', filters.category);
  }
  params.set('limit', String(limit));
  params.set('offset', String(offset));

  const page = await studentSession.withSession(
    (accessToken) =>
      studentClient.request<ApiGuidePage>(
        `/api/v1/guides?${params.toString()}`,
        {
          authToken: accessToken,
          signal,
        },
      ),
    { retryOnUnauthorized: true },
  );

  return mapGuidePage(page);
}

export async function getGuideById(
  id: string,
  signal?: AbortSignal,
): Promise<ApiResponse<CampusGuide | null>> {
  if (API_MODE === 'mock') {
    return mockCampusApi.getGuideById(id);
  }

  try {
    const detail = await studentSession.withSession(
      (accessToken) =>
        studentClient.request<ApiGuideDetail>(
          `/api/v1/guides/${encodeURIComponent(id)}`,
          {
            authToken: accessToken,
            signal,
          },
        ),
      { retryOnUnauthorized: true },
    );

    return { success: true, data: mapGuideDetail(detail) };
  } catch (error) {
    if (error instanceof ApiHttpError && error.status === 404) {
      return { success: true, data: null };
    }
    throw error;
  }
}

export function searchGuides(
  keyword: string,
  signal?: AbortSignal,
): Promise<GuideListResponse> {
  return getGuides({ keyword }, signal);
}

export async function submitFeedback(
  request: FeedbackRequest,
): Promise<ApiResponse<FeedbackReceipt>> {
  if (API_MODE === 'mock') {
    return mockCampusApi.submitFeedback(request);
  }

  const receipt = await studentSession.withSession(
    (accessToken) =>
      studentClient.request<ApiFeedbackReceipt>('/api/v1/feedback', {
        method: 'POST',
        authToken: accessToken,
        body: mapFeedbackRequest(request),
      }),
    { retryOnUnauthorized: true },
  );

  return {
    success: true,
    data: mapFeedbackReceipt(receipt),
  };
}

export function formatCampusError(error: unknown): string {
  if (error instanceof ApiHttpError) {
    if (error.status === 404) {
      return '指南不存在或已失效。';
    }
    if (error.status === 403) {
      return '当前会话无权访问该内容。';
    }
    if (error.status === 503) {
      return error.detail.message || '校园知识库暂时不可用。';
    }
    return error.detail.message;
  }
  if (error instanceof ApiNetworkError) {
    return '无法连接校园服务，请确认本机后端已启动。';
  }
  if (error instanceof DOMException && error.name === 'AbortError') {
    return '';
  }
  return error instanceof Error ? error.message : '请求失败，请稍后重试。';
}
