import {
  ApiHttpError,
  ApiNetworkError,
} from '../api/errors';
import { API_MODE } from '../api/client';
import { LiveStudentChatApi, type StudentChatApi } from '../api/chat';
import { MockChatService } from '../api/mockChatService';

export { API_MODE };

const chatApi: StudentChatApi =
  API_MODE === 'live'
    ? new LiveStudentChatApi()
    : new MockChatService();

export const chatService = {
  health: () => chatApi.health(),
  startSession: () => chatApi.startSession(),
  endSession: () => chatApi.endSession(),
  send: chatApi.send.bind(chatApi),
  cancel: chatApi.cancel.bind(chatApi),
  history: chatApi.history.bind(chatApi),
  remove: chatApi.remove.bind(chatApi),
  image: chatApi.image.bind(chatApi),
  download: chatApi.download.bind(chatApi),
  listConversations: chatApi.listConversations.bind(chatApi),
  forgetConversation: chatApi.forgetConversation.bind(chatApi),
  onSessionInvalidated: chatApi.onSessionInvalidated.bind(chatApi),
};

const friendlyApiErrors: Record<string, string> = {
  unauthorized: '学生会话已过期，请重新提问',
  forbidden: '当前会话无权访问该内容',
  not_found: '该对话或资料已失效，请重新读取历史',
  in_progress: '本轮回答仍在处理中，请稍后重试',
  conversation_busy: '同一对话已有问题正在处理，请等待完成',
  cancelled: '本次回答已取消，请重新发送问题',
  message_id_reused: '该消息编号已用于其他请求，请重新发送问题',
  evidence_changed: '引用资料已更新，请重新读取当前对话',
  kb_unavailable: '知识库暂时不可用，请稍后重试',
};

export function formatChatError(error: unknown): string {
  if (error instanceof ApiHttpError) {
    const retryHint = error.detail.retryable ? ' 可稍后重新尝试。' : '';
    const message = (
      friendlyApiErrors[error.detail.code] ?? error.detail.message
    ).replace(/[。！!]+$/, '');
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
