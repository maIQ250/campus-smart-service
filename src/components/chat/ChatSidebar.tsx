import {
  ArrowUp,
  MessageCircleMore,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import type { LocalChatHistoryItem } from '../../types/chatApi';

interface ChatSidebarProps {
  prompts: readonly string[];
  conversations: LocalChatHistoryItem[];
  currentConversationId: string | null;
  disabled: boolean;
  isDemo: boolean;
  onNewConversation: () => void;
  onSelectConversation: (conversationId: string) => void;
  onDeleteConversation: (conversationId: string) => Promise<void>;
  onSelectPrompt: (prompt: string) => void;
}

function formatUpdatedAt(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return date.toLocaleDateString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
  });
}

export function ChatSidebar({
  prompts,
  conversations,
  currentConversationId,
  disabled,
  isDemo,
  onNewConversation,
  onSelectConversation,
  onDeleteConversation,
  onSelectPrompt,
}: ChatSidebarProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  async function deleteConversation(conversationId: string) {
    await onDeleteConversation(conversationId);
    setConfirmDeleteId(null);
  }

  return (
    <aside className="quick-questions chat-sidebar">
      <button
        className="chat-sidebar__new"
        type="button"
        disabled={disabled}
        onClick={onNewConversation}
      >
        <Plus size={16} aria-hidden="true" />
        新建对话
      </button>

      <section className="chat-history">
        <div className="chat-history__heading">
          <MessageCircleMore size={17} aria-hidden="true" />
          <div>
            <strong>历史会话</strong>
            <span>
              {isDemo ? '仅保存在当前浏览器' : '本次学生会话内维护'}
            </span>
          </div>
        </div>

        <div className="chat-history__list">
          {conversations.length === 0 ? (
            <p>
              {isDemo
                ? '完成首次提问后会出现在这里。'
                : '首问成功后，当前学生会话的对话会出现在这里。'}
            </p>
          ) : (
            conversations.map((conversation) => {
              const isCurrent =
                conversation.conversation_id === currentConversationId;
              const isConfirming =
                confirmDeleteId === conversation.conversation_id;

              return (
                <div
                  className={`chat-history__item${isCurrent ? ' is-current' : ''}`}
                  key={conversation.conversation_id}
                >
                  <button
                    className="chat-history__select"
                    type="button"
                    disabled={disabled}
                    aria-current={isCurrent ? 'true' : undefined}
                    onClick={() =>
                      onSelectConversation(conversation.conversation_id)
                    }
                  >
                    <strong>{conversation.title}</strong>
                    <span>
                      {formatUpdatedAt(conversation.updated_at)} ·{' '}
                      {conversation.turn_count} 轮
                    </span>
                  </button>

                  {isConfirming ? (
                    <div className="chat-history__confirm">
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() =>
                          void deleteConversation(conversation.conversation_id)
                        }
                      >
                        删除
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                      >
                        取消
                      </button>
                    </div>
                  ) : (
                    <button
                      className="chat-history__delete"
                      type="button"
                      disabled={disabled}
                      aria-label={`删除会话：${conversation.title}`}
                      onClick={() =>
                        setConfirmDeleteId(conversation.conversation_id)
                      }
                    >
                      <Trash2 size={13} aria-hidden="true" />
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>

      <section className="chat-suggestions">
        <div className="quick-questions__heading">
          <MessageCircleMore size={18} aria-hidden="true" />
          <div>
            <strong>{isDemo ? '状态测试问题' : '常见问题'}</strong>
            <span>
              {isDemo ? '覆盖 OpenAPI 回答状态' : '点击即可向本机知识库提问'}
            </span>
          </div>
        </div>
        <div className="quick-questions__list">
          {prompts.map((prompt, index) => (
            <button
              key={`${prompt}-${index}`}
              type="button"
              disabled={disabled}
              onClick={() => onSelectPrompt(prompt)}
            >
              {prompt}
              <ArrowUp className="quick-questions__arrow" size={15} />
            </button>
          ))}
        </div>
      </section>

      <div className="quick-questions__note">
        <ShieldCheck size={16} aria-hidden="true" />
        <span>
          {isDemo
            ? '全部回答、附件和图片均由本地 Mock 生成，不发送聊天网络请求。'
            : '历史按当前学生令牌维护；刷新页面或令牌过期后需要重新提问。'}
        </span>
      </div>
    </aside>
  );
}
