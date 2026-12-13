import type { ApiError } from '../types/chatApi';

export class ApiHttpError extends Error {
  readonly status: number;
  readonly detail: ApiError;

  constructor(status: number, detail: ApiError) {
    super(detail.message);
    this.name = 'ApiHttpError';
    this.status = status;
    this.detail = detail;
  }
}

export class ApiNetworkError extends Error {
  constructor(message = '无法连接校园服务，请确认后端已经启动。') {
    super(message);
    this.name = 'ApiNetworkError';
  }
}
