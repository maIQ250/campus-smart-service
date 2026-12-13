import { ApiHttpError, ApiNetworkError } from './errors';
import {
  questions,
  replies,
  unavailable,
} from './contract/fixtures';
import type {
  CancelResult,
  ChatRequest,
  ChatResponse,
  ChatStatus,
  Conversation,
  Health,
  LocalChatHistoryItem,
  Session,
} from '../types/chatApi';

const HISTORY_STORAGE_KEY = 'campus-chat-mock-history-v1';
const SESSION_DURATION_MS = 2 * 60 * 60 * 1000;
const CHAT_ATTACHMENT_PATH =
  /^\/api\/v1\/chat\/[0-9a-f-]+\/attachments\/[0-9a-f-]+$/i;

interface StoredConversation extends Conversation {
  created_at: string;
  updated_at: string;
}

class MockCancellationError extends DOMException {
  constructor() {
    super('本次回答已停止', 'AbortError');
  }
}

export const mockChatPrompts = [
  questions.question.message,
  '我想补办校园卡，但不确定是哪个校区',
  '显示一下来源冲突的情况',
  '显示没有可靠依据的情况',
  '显示仅提供原文的降级情况',
  '显示本地手册来源与空链接',
  '模拟长时间回答，用于测试停止',
  '模拟请求失败',
  '模拟 503 服务不可用',
] as const;

function scenarioFromMessage(message: string): ChatStatus {
  const normalized = message.toLocaleLowerCase('zh-CN');

  if (normalized.includes('来源冲突') || normalized.includes('冲突')) {
    return 'conflict';
  }
  if (
    normalized.includes('没有可靠依据') ||
    normalized.includes('无依据')
  ) {
    return 'no_evidence';
  }
  if (
    normalized.includes('仅提供原文') ||
    normalized.includes('降级')
  ) {
    return 'evidence_only';
  }
  if (
    normalized.includes('不确定') ||
    normalized.includes('哪个校区')
  ) {
    return 'clarify';
  }

  return 'answered';
}

function isStoredConversation(value: unknown): value is StoredConversation {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Partial<StoredConversation>;
  return (
    typeof candidate.conversation_id === 'string' &&
    typeof candidate.created_at === 'string' &&
    typeof candidate.updated_at === 'string' &&
    Array.isArray(candidate.turns)
  );
}

function readHistoryStore(): StoredConversation[] {
  try {
    const stored = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!stored) {
      return [];
    }
    const parsed: unknown = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed.filter(isStoredConversation) : [];
  } catch {
    return [];
  }
}

function writeHistoryStore(conversations: StoredConversation[]): void {
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(conversations));
  } catch {
    // Local storage may be unavailable in privacy mode; the current session still works in memory.
  }
}

function cloneResponse(
  fixture: ChatResponse,
  input: ChatRequest,
  conversationId: string,
): ChatResponse {
  const response = structuredClone(fixture);

  return {
    ...response,
    request_id: crypto.randomUUID(),
    conversation_id: conversationId,
    message_id: input.message_id,
    answered_at: new Date().toISOString(),
    images: response.images.map((image) => ({
      ...image,
      thumbnail_url: `/api/v1/chat/${conversationId}/images/${image.image_ref_id}/thumbnail`,
      full_url: `/api/v1/chat/${conversationId}/images/${image.image_ref_id}/full`,
    })),
  };
}

function createDemoImageSvg(): Blob {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop stop-color="#0b2141"/>
          <stop offset="1" stop-color="#174f9e"/>
        </linearGradient>
      </defs>
      <rect width="960" height="540" fill="url(#bg)"/>
      <path d="M120 420H840M220 420V190H500V420M500 270H740V420" fill="none" stroke="#69b8f5" stroke-width="8"/>
      <circle cx="360" cy="305" r="55" fill="#fff" opacity=".92"/>
      <text x="360" y="320" text-anchor="middle" font-size="44" font-family="sans-serif" fill="#123b6d">3</text>
      <text x="480" y="105" text-anchor="middle" font-size="36" font-weight="700" font-family="sans-serif" fill="#fff">本地 Mock 示例图片</text>
      <text x="480" y="155" text-anchor="middle" font-size="20" font-family="sans-serif" fill="#a9cbed">演示数据 · 非珠海科技学院官方办事信息</text>
      <text x="480" y="475" text-anchor="middle" font-size="22" font-family="sans-serif" fill="#8dd5ec">示例大学 · 学生服务中心</text>
    </svg>
  `;

  return new Blob([svg], { type: 'image/svg+xml' });
}

function createDemoAttachmentPdf(): Blob {
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>',
    '<< /Length 98 >>\nstream\nBT /F1 18 Tf 70 760 Td (Campus Smart Service Mock Attachment) Tj ET\nendstream',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = [0];

  objects.forEach((object, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets.slice(1)) {
    pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
}

interface PendingRequest {
  cancel: () => void;
}

export class MockChatService {
  readonly mode = 'mock' as const;

  private sessionActive = false;
  private sessionExpiresAt = '';
  private pending = new Map<string, PendingRequest>();
  private invalidationListeners = new Set<() => void>();

  async health(): Promise<Health> {
    await this.delay('health', 220);
    return {
      status: 'degraded',
      database: 'ready',
      chat_model: 'configured',
      embedding: 'disabled',
    };
  }

  async startSession(): Promise<Session> {
    await this.delay('session', 220);
    this.sessionActive = true;
    this.sessionExpiresAt = new Date(
      Date.now() + SESSION_DURATION_MS,
    ).toISOString();

    return {
      access_token: 'mock-local-session-not-a-token',
      expires_at: this.sessionExpiresAt,
      role: 'student',
    };
  }

  async endSession(): Promise<void> {
    await this.delay('end-session', 180);
    this.sessionActive = false;
    this.sessionExpiresAt = '';
    for (const request of this.pending.values()) {
      request.cancel();
    }
    this.pending.clear();
    try {
      window.localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // The current in-memory list is still cleared below.
    }
    this.notifyInvalidated();
  }

  listConversations(): LocalChatHistoryItem[] {
    return readHistoryStore()
      .map((conversation) => {
        const firstQuestion = conversation.turns[0]?.message ?? '新对话';
        return {
          conversation_id: conversation.conversation_id,
          title:
            firstQuestion.length > 30
              ? `${firstQuestion.slice(0, 30)}…`
              : firstQuestion,
          updated_at: conversation.updated_at,
          turn_count: conversation.turns.length,
        };
      })
      .sort(
        (left, right) =>
          Date.parse(right.updated_at) - Date.parse(left.updated_at),
      );
  }

  async send(
    input: ChatRequest,
    signal?: AbortSignal,
  ): Promise<ChatResponse> {
    if (
      !this.sessionActive ||
      !this.sessionExpiresAt ||
      Date.parse(this.sessionExpiresAt) <= Date.now()
    ) {
      this.sessionActive = false;
      throw new ApiHttpError(401, {
        request_id: crypto.randomUUID(),
        code: 'unauthorized',
        message: '本地学生会话已过期，请重新建立演示会话。',
        retryable: false,
        fields: [],
      });
    }

    const isSlow = input.message.includes('长时间');
    const isNetworkFailure = input.message.includes('请求失败');
    const is503 = input.message.includes('503');
    await this.delay(
      input.message_id,
      isNetworkFailure ? 700 : isSlow ? 6000 : 1000,
      signal,
    );

    if (isNetworkFailure) {
      throw new ApiNetworkError('本地模拟请求失败，请重新尝试。');
    }
    if (is503) {
      throw new ApiHttpError(503, {
        ...unavailable,
        request_id: crypto.randomUUID(),
      });
    }

    const conversationId = input.conversation_id ?? crypto.randomUUID();
    const status = scenarioFromMessage(input.message);
    const response = cloneResponse(
      replies[status],
      input,
      conversationId,
    );
    if (
      input.message.includes('手册') &&
      response.sources.length > 0
    ) {
      response.sources = response.sources.map((source, index) => ({
        ...source,
        source_type: 'markdown',
        url: null,
        section: '第三章 · 校园卡办理',
        line_start: 12 + index * 10,
        line_end: 18 + index * 10,
        citations: [
          {
            code: 'S1',
            label: '手册附件下载说明',
            url: 'https://example.org/handbook',
          },
        ],
      }));
    }
    const history = readHistoryStore();
    const existing = history.find(
      (conversation) => conversation.conversation_id === conversationId,
    );
    const now = new Date().toISOString();

    if (existing) {
      existing.turns.push({
        message_id: input.message_id,
        message: input.message,
        answer: response,
      });
      existing.updated_at = now;
    } else {
      history.push({
        conversation_id: conversationId,
        created_at: now,
        updated_at: now,
        turns: [
          {
            message_id: input.message_id,
            message: input.message,
            answer: response,
          },
        ],
      });
    }

    writeHistoryStore(history);
    return response;
  }

  async cancel(messageId: string): Promise<CancelResult> {
    const active = this.pending.get(messageId);
    if (active) {
      active.cancel();
      return { status: 'cancelled' };
    }

    const completed = readHistoryStore().some((conversation) =>
      conversation.turns.some((turn) => turn.message_id === messageId),
    );
    return { status: completed ? 'completed' : 'cancelled' };
  }

  async history(conversationId: string): Promise<Conversation> {
    await this.delay(`history-${conversationId}`, 320);
    const conversation = readHistoryStore().find(
      (item) => item.conversation_id === conversationId,
    );

    if (!conversation) {
      throw new ApiHttpError(404, {
        request_id: crypto.randomUUID(),
        code: 'not_found',
        message: '该本地演示对话不存在。',
        retryable: false,
        fields: [],
      });
    }

    return {
      conversation_id: conversation.conversation_id,
      turns: conversation.turns,
    };
  }

  async remove(conversationId: string): Promise<void> {
    await this.delay(`delete-${conversationId}`, 260);
    writeHistoryStore(
      readHistoryStore().filter(
        (conversation) => conversation.conversation_id !== conversationId,
      ),
    );
  }

  async image(_path: string, signal?: AbortSignal): Promise<Blob> {
    await this.delay(`image-${crypto.randomUUID()}`, 240, signal);
    return createDemoImageSvg();
  }

  async download(path: string, signal?: AbortSignal): Promise<Blob> {
    if (!CHAT_ATTACHMENT_PATH.test(path)) {
      throw new Error('本地 Mock 收到了无效附件路径');
    }
    await this.delay(`attachment-${crypto.randomUUID()}`, 260, signal);
    return createDemoAttachmentPdf();
  }

  forgetConversation(conversationId: string): void {
    writeHistoryStore(
      readHistoryStore().filter(
        (conversation) => conversation.conversation_id !== conversationId,
      ),
    );
  }

  onSessionInvalidated(listener: () => void): () => void {
    this.invalidationListeners.add(listener);
    return () => {
      this.invalidationListeners.delete(listener);
    };
  }

  private delay(
    key: string,
    duration: number,
    signal?: AbortSignal,
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      let settled = false;

      const cleanup = () => {
        window.clearTimeout(timer);
        signal?.removeEventListener('abort', handleAbort);
        this.pending.delete(key);
      };

      const finish = () => {
        if (settled) {
          return;
        }
        settled = true;
        cleanup();
        resolve();
      };

      const cancel = () => {
        if (settled) {
          return;
        }
        settled = true;
        cleanup();
        reject(new MockCancellationError());
      };

      const handleAbort = () => {
        cancel();
      };

      const timer = window.setTimeout(finish, duration);
      this.pending.set(key, { cancel });

      if (signal?.aborted) {
        cancel();
        return;
      }
      signal?.addEventListener('abort', handleAbort, { once: true });
    });
  }

  private notifyInvalidated(): void {
    for (const listener of this.invalidationListeners) {
      listener();
    }
  }
}
