import {
  ApiHttpError,
  ApiNetworkError,
} from '../api/errors';
import { MockChatService } from '../api/mockChatService';

const chatApi = new MockChatService();

export const CHAT_API_MODE = 'mock' as const;

export const chatService = {
  health: () => chatApi.health(),
  startSession: () => chatApi.startSession(),
  endSession: () => chatApi.endSession(),
  send: chatApi.send.bind(chatApi),
  cancel: chatApi.cancel.bind(chatApi),
  history: chatApi.history.bind(chatApi),
  remove: chatApi.remove.bind(chatApi),
  image: chatApi.image.bind(chatApi),
  listConversations: chatApi.listConversations.bind(chatApi),
};

export function formatChatError(error: unknown): string {
  if (error instanceof ApiHttpError) {
    const retryHint = error.detail.retryable ? ' 可稍后重新尝试。' : '';
    const message = error.detail.message.replace(/[。！!]+$/, '');
    return `${message}。${retryHint}`;
  }
  if (error instanceof ApiNetworkError) {
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return '聊天服务暂时不可用，请稍后重试。';
}
