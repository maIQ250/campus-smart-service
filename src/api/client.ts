import { ApiHttpError, ApiNetworkError } from './errors';
import type { ApiError, ApiMode } from '../types/chatApi';

export { ApiHttpError, ApiNetworkError } from './errors';

export const API_V1_PREFIX = '/api/v1';
const configuredMode = import.meta.env.VITE_API_MODE?.trim();
export const API_MODE: ApiMode =
  configuredMode === 'live' || configuredMode === 'mock'
    ? configuredMode
    : import.meta.env.DEV
      ? 'live'
      : 'mock';
export const CHAT_API_MODE = API_MODE;

function resolveApiOrigin(): string {
  const configured = import.meta.env.VITE_CAMPUS_API_BASE_URL?.trim();
  const fallback = import.meta.env.DEV
    ? 'http://127.0.0.1:8000'
    : window.location.origin;

  try {
    return new URL(configured || fallback, window.location.origin).origin;
  } catch {
    throw new Error('VITE_CAMPUS_API_BASE_URL 不是有效的后端根地址');
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'DELETE';
  body?: unknown;
  signal?: AbortSignal;
  authToken?: string;
  responseType?: 'json' | 'blob' | 'empty';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function fallbackApiError(status: number): ApiError {
  return {
    request_id: '',
    code: 'http_error',
    message: `校园服务请求失败（HTTP ${status}）`,
    retryable: status >= 500,
    fields: [],
  };
}

async function parseApiError(response: Response): Promise<ApiError> {
  try {
    const payload: unknown = await response.json();

    if (
      isRecord(payload) &&
      typeof payload.request_id === 'string' &&
      typeof payload.code === 'string' &&
      typeof payload.message === 'string' &&
      typeof payload.retryable === 'boolean' &&
      Array.isArray(payload.fields)
    ) {
      return {
        request_id: payload.request_id,
        code: payload.code,
        message: payload.message,
        retryable: payload.retryable,
        fields: payload.fields.filter(
          (field): field is { path: string; message: string } =>
            isRecord(field) &&
            typeof field.path === 'string' &&
            typeof field.message === 'string',
        ),
      };
    }
  } catch {
    return fallbackApiError(response.status);
  }

  return fallbackApiError(response.status);
}

export class CampusApiClient {
  readonly origin: string;

  constructor(origin = resolveApiOrigin()) {
    this.origin = origin.replace(/\/$/, '');
  }

  async request<T>(
    path: string,
    options: RequestOptions = {},
  ): Promise<T> {
    if (!path.startsWith(`${API_V1_PREFIX}/`)) {
      throw new Error(`API 路径必须使用 ${API_V1_PREFIX} 前缀`);
    }

    const url = new URL(path, this.origin);
    if (
      url.origin !== this.origin ||
      !url.pathname.startsWith(`${API_V1_PREFIX}/`)
    ) {
      throw new Error('API 路径无效或超出配置的后端根地址');
    }

    const headers = new Headers({ Accept: 'application/json' });
    if (options.authToken) {
      headers.set('Authorization', `Bearer ${options.authToken}`);
    }
    if (options.body !== undefined) {
      headers.set('Content-Type', 'application/json');
    }

    let response: Response;

    try {
      response = await fetch(url, {
        method: options.method ?? 'GET',
        headers,
        signal: options.signal,
        redirect: 'error',
        cache: 'no-store',
        credentials: 'omit',
        body:
          options.body === undefined ? undefined : JSON.stringify(options.body),
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        throw error;
      }
      throw new ApiNetworkError();
    }

    if (!response.ok) {
      throw new ApiHttpError(response.status, await parseApiError(response));
    }

    if (response.status === 204 || options.responseType === 'empty') {
      return undefined as T;
    }
    if (options.responseType === 'blob') {
      return (await response.blob()) as T;
    }

    return (await response.json()) as T;
  }
}
