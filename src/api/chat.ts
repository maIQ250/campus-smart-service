import { CampusApiClient } from './client';
import { StudentSessionManager } from './session';
import { studentClient, studentSession } from './student';
import type {
  ApiMode,
  CancelResult,
  ChatRequest,
  ChatResponse,
  Conversation,
  Health,
  LocalChatHistoryItem,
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
  download(path: string, signal?: AbortSignal): Promise<Blob>;
  listConversations(): LocalChatHistoryItem[];
  forgetConversation(conversationId: string): void;
  onSessionInvalidated(listener: () => void): () => void;
}

const CHAT_IMAGE_PATH =
  /^\/api\/v1\/chat\/[0-9a-f-]+\/images\/[0-9a-f-]+\/(thumbnail|full)$/i;
const CHAT_ATTACHMENT_PATH =
  /^\/api\/v1\/chat\/[0-9a-f-]+\/attachments\/[0-9a-f-]+$/i;

export class LiveStudentChatApi implements StudentChatApi {
  readonly mode = 'live' as const;

  private readonly client: CampusApiClient;
  private readonly session: StudentSessionManager;
  private readonly conversations = new Map<string, LocalChatHistoryItem>();
  private readonly seenMessages = new Map<string, Set<string>>();
  private readonly invalidationListeners = new Set<() => void>();

  constructor(
    client: CampusApiClient = studentClient,
    session: StudentSessionManager = studentSession,
  ) {
    this.client = client;
    this.session = session;
    this.session.onInvalidated(() => this.invalidateSession());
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

  async send(
    input: ChatRequest,
    signal?: AbortSignal,
  ): Promise<ChatResponse> {
    const response = await this.session.withSession((accessToken) =>
      this.client.request<ChatResponse>('/api/v1/chat', {
        method: 'POST',
        authToken: accessToken,
        body: input,
        signal,
      }),
    );
    this.recordConversation(response, input.message);
    return response;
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

  async history(conversationId: string): Promise<Conversation> {
    const conversation = await this.session.withSession((accessToken) =>
      this.client.request<Conversation>(
        `/api/v1/chat/${encodeURIComponent(conversationId)}`,
        { authToken: accessToken },
      ),
    );
    this.recordHistory(conversation);
    return conversation;
  }

  async remove(conversationId: string): Promise<void> {
    await this.session.withSession((accessToken) =>
      this.client.request<void>(
        `/api/v1/chat/${encodeURIComponent(conversationId)}`,
        {
          method: 'DELETE',
          authToken: accessToken,
          responseType: 'empty',
        },
      ),
    );
    this.forgetConversation(conversationId);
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

  download(path: string, signal?: AbortSignal): Promise<Blob> {
    if (!CHAT_ATTACHMENT_PATH.test(path)) {
      throw new Error('后端返回了不符合 OpenAPI 约定的附件路径');
    }

    return this.session.withSession((accessToken) =>
      this.client.request<Blob>(path, {
        authToken: accessToken,
        responseType: 'blob',
        signal,
      }),
    );
  }

  listConversations(): LocalChatHistoryItem[] {
    return [...this.conversations.values()]
      .map((conversation) => ({ ...conversation }))
      .sort(
        (left, right) =>
          Date.parse(right.updated_at) - Date.parse(left.updated_at),
      );
  }

  forgetConversation(conversationId: string): void {
    this.conversations.delete(conversationId);
    this.seenMessages.delete(conversationId);
  }

  onSessionInvalidated(listener: () => void): () => void {
    this.invalidationListeners.add(listener);
    return () => {
      this.invalidationListeners.delete(listener);
    };
  }

  private recordConversation(response: ChatResponse, firstMessage: string): void {
    const conversationId = response.conversation_id;
    const existing = this.conversations.get(conversationId);
    const seen = this.seenMessages.get(conversationId) ?? new Set<string>();

    if (!seen.has(response.message_id)) {
      seen.add(response.message_id);
      this.seenMessages.set(conversationId, seen);
      this.conversations.set(conversationId, {
        conversation_id: conversationId,
        title:
          existing?.title ??
          (firstMessage.length > 30
            ? `${firstMessage.slice(0, 30)}…`
            : firstMessage),
        updated_at: response.answered_at,
        turn_count: existing ? existing.turn_count + 1 : 1,
      });
    }
  }

  private recordHistory(conversation: Conversation): void {
    const firstMessage = conversation.turns[0]?.message ?? '新对话';
    const latestAnswer = conversation.turns
      .map((turn) => turn.answer?.answered_at)
      .filter((value): value is string => Boolean(value))
      .at(-1);

    this.conversations.set(conversation.conversation_id, {
      conversation_id: conversation.conversation_id,
      title:
        firstMessage.length > 30
          ? `${firstMessage.slice(0, 30)}…`
          : firstMessage,
      updated_at: latestAnswer ?? new Date().toISOString(),
      turn_count: conversation.turns.length,
    });
    this.seenMessages.set(
      conversation.conversation_id,
      new Set(conversation.turns.map((turn) => turn.message_id)),
    );
  }

  private invalidateSession(): void {
    this.conversations.clear();
    this.seenMessages.clear();
    for (const listener of this.invalidationListeners) {
      listener();
    }
  }
}
