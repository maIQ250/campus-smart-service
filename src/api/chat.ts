import { CampusApiClient } from './client';
import { StudentSessionManager } from './session';
import type {
  ApiMode,
  CancelResult,
  ChatRequest,
  ChatResponse,
  Conversation,
  Health,
  Session,
} from '../types/chatApi';

export interface StudentChatApi {
  readonly mode: ApiMode;
  health(): Promise<Health>;
  startSession(): Promise<Session>;
  endSession(): Promise<void>;
  send(input: ChatRequest, signal?: AbortSignal): Promise<ChatResponse>;
  cancel(messageId: string): Promise<CancelResult>;
  history(conversationId: string): Promise<Conversation>;
  remove(conversationId: string): Promise<void>;
  image(path: string, signal?: AbortSignal): Promise<Blob>;
}

const CHAT_IMAGE_PATH =
  /^\/api\/v1\/chat\/[0-9a-f-]+\/images\/[0-9a-f-]+\/(thumbnail|full)$/i;

export class LiveStudentChatApi implements StudentChatApi {
  readonly mode = 'live' as const;

  private readonly client: CampusApiClient;
  private readonly session: StudentSessionManager;

  constructor(client = new CampusApiClient()) {
    this.client = client;
    this.session = new StudentSessionManager(client);
  }

  health(): Promise<Health> {
    return this.client.request<Health>('/api/v1/health');
  }

  startSession(): Promise<Session> {
    return this.session.start();
  }

  endSession(): Promise<void> {
    return this.session.end();
  }

  send(input: ChatRequest, signal?: AbortSignal): Promise<ChatResponse> {
    return this.session.withSession((accessToken) =>
      this.client.request<ChatResponse>('/api/v1/chat', {
        method: 'POST',
        authToken: accessToken,
        body: input,
        signal,
      }),
    );
  }

  cancel(messageId: string): Promise<CancelResult> {
    return this.session.withSession((accessToken) =>
      this.client.request<CancelResult>('/api/v1/chat/cancel', {
        method: 'POST',
        authToken: accessToken,
        body: { message_id: messageId },
      }),
    );
  }

  history(conversationId: string): Promise<Conversation> {
    return this.session.withSession((accessToken) =>
      this.client.request<Conversation>(
        `/api/v1/chat/${encodeURIComponent(conversationId)}`,
        { authToken: accessToken },
      ),
    );
  }

  remove(conversationId: string): Promise<void> {
    return this.session.withSession((accessToken) =>
      this.client.request<void>(
        `/api/v1/chat/${encodeURIComponent(conversationId)}`,
        {
          method: 'DELETE',
          authToken: accessToken,
          responseType: 'empty',
        },
      ),
    );
  }

  image(path: string, signal?: AbortSignal): Promise<Blob> {
    if (!CHAT_IMAGE_PATH.test(path)) {
      throw new Error('后端返回了不符合 OpenAPI 约定的图片路径');
    }

    return this.session.withSession((accessToken) =>
      this.client.request<Blob>(path, {
        authToken: accessToken,
        responseType: 'blob',
        signal,
      }),
    );
  }
}
