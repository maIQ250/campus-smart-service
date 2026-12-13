import {
  Bot,
  History,
  LoaderCircle,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserRound,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { chatResponseText } from '../api/chatAdapter';
import { ApiHttpError } from '../api/errors';
import { mockChatPrompts } from '../api/mockChatService';
import { ChatComposer } from '../components/chat/ChatComposer';
import { ChatResponseView } from '../components/chat/ChatResponseView';
import { ChatSidebar } from '../components/chat/ChatSidebar';
import { EmptyState } from '../components/common/EmptyState';
import { PageHeader } from '../components/common/PageHeader';
import { mockQuestions } from '../data/mockQuestions';
import {
  API_MODE,
  chatService,
  formatChatError,
} from '../services/chatService';
import type {
  ChatRequest,
  ChatResponse,
  ChatUiMessage,
  Conversation,
  Health,
  LocalChatHistoryItem,
} from '../types/chatApi';

const IS_DEMO = API_MODE === 'mock';

function createWelcomeMessage(): ChatUiMessage {
  return {
    id: 'welcome',
    role: 'assistant',
    content: IS_DEMO
      ? '你好，我是校园服务助手。当前使用本地 Mock 演示数据，示例大学内容不代表珠海科技学院的真实通知。'
      : '你好，我是校园服务助手。你可以询问校园办事、材料、地点和开放时间，回答会附带可核验来源。',
    timestamp: new Date().toISOString(),
    isDemo: IS_DEMO,
  };
}

function mapHistoryToMessages(conversation: Conversation): ChatUiMessage[] {
  const messages: ChatUiMessage[] = [createWelcomeMessage()];

  for (const turn of conversation.turns) {
    messages.push({
      id: turn.message_id,
      role: 'user',
      content: turn.message,
      timestamp: turn.answer?.answered_at ?? new Date().toISOString(),
    });

    messages.push(
      turn.answer
        ? {
            id: `answer-${turn.answer.request_id}-${turn.answer.message_id}`,
            role: 'assistant',
            content: chatResponseText(turn.answer),
            timestamp: turn.answer.answered_at,
            response: turn.answer,
            isDemo: IS_DEMO,
          }
        : {
            id: `expired-${turn.message_id}`,
            role: 'assistant',
            content: '资料已更新，请重新提问。',
            timestamp: new Date().toISOString(),
            isDemo: IS_DEMO,
          },
    );
  }

  return messages;
}

export function ChatPage() {
  const [searchParams] = useSearchParams();
  const [messages, setMessages] = useState<ChatUiMessage[]>([
    createWelcomeMessage(),
  ]);
  const [input, setInput] = useState(searchParams.get('q') ?? '');
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [conversations, setConversations] = useState<LocalChatHistoryItem[]>(
    [],
  );
  const [isInitializing, setIsInitializing] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [isStopping, setIsStopping] = useState(false);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [requestError, setRequestError] = useState('');
  const [connectionError, setConnectionError] = useState('');
  const [notice, setNotice] = useState('');
  const [failedRequest, setFailedRequest] = useState<ChatRequest | null>(null);
  const [activeRequest, setActiveRequest] = useState<ChatRequest | null>(null);
  const [health, setHealth] = useState<Health | null>(null);
  const messageEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const sendingRef = useRef(false);
  const stopRequestedRef = useRef(false);
  const requestControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    let active = true;
    setConversations(chatService.listConversations());

    void Promise.all([chatService.health(), chatService.startSession()])
      .then(([healthResult]) => {
        if (active) {
          setHealth(healthResult);
          setConnectionError('');
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setConnectionError(formatChatError(error));
        }
      })
      .finally(() => {
        if (active) {
          setIsInitializing(false);
        }
      });

    return () => {
      active = false;
      requestControllerRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    return chatService.onSessionInvalidated(() => {
      requestControllerRef.current?.abort();
      sendingRef.current = false;
      setConversations([]);
      setConversationId(null);
      setMessages([createWelcomeMessage()]);
      setActiveRequest(null);
      setFailedRequest(null);
      setIsSending(false);
      setIsStopping(false);
      setNotice('');
      setRequestError('学生会话已失效，请重新提问。');
    });
  }, []);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({
      behavior: messages.length > 1 ? 'smooth' : 'instant',
      block: 'end',
    });
  }, [messages, isSending]);

  async function executeRequest(
    request: ChatRequest,
    appendUserMessage: boolean,
  ) {
    if (sendingRef.current) {
      return;
    }

    sendingRef.current = true;
    stopRequestedRef.current = false;
    const controller = new AbortController();
    requestControllerRef.current = controller;
    setActiveRequest(request);
    setFailedRequest(null);
    setRequestError('');
    setNotice('');
    setIsSending(true);

    if (appendUserMessage) {
      setMessages((current) => [
        ...current,
        {
          id: request.message_id,
          role: 'user',
          content: request.message,
          timestamp: new Date().toISOString(),
        },
      ]);
    }

    try {
      const response: ChatResponse = await chatService.send(
        request,
        controller.signal,
      );

      if (stopRequestedRef.current) {
        return;
      }

      setConversationId(response.conversation_id);
      setMessages((current) => [
        ...current,
        {
          id: `answer-${response.request_id}-${response.message_id}`,
          role: 'assistant',
          content: chatResponseText(response),
          timestamp: response.answered_at,
          response,
          isDemo: IS_DEMO,
        },
      ]);
      setConversations(chatService.listConversations());
      setConnectionError('');
    } catch (error) {
      if (
        error instanceof DOMException &&
        error.name === 'AbortError' &&
        stopRequestedRef.current
      ) {
        setNotice('本次生成已停止，未写入对话历史。');
      } else if (
        !(error instanceof DOMException && error.name === 'AbortError')
      ) {
        if (error instanceof ApiHttpError && error.status === 401) {
          setRequestError('学生会话已过期，请重新提问。');
          setFailedRequest(null);
        } else {
          setRequestError(formatChatError(error));
          setFailedRequest(request);
        }
      }
    } finally {
      sendingRef.current = false;
      requestControllerRef.current = null;
      setActiveRequest(null);
      setIsSending(false);
      setIsStopping(false);
      inputRef.current?.focus();
    }
  }

  function sendQuestion(question: string) {
    const message = question.trim();

    if (!message || sendingRef.current) {
      return;
    }
    if (message.length > 2000) {
      setRequestError('问题内容不能超过 2000 个字符。');
      return;
    }

    const request: ChatRequest = {
      conversation_id: conversationId,
      message_id: crypto.randomUUID(),
      message,
    };

    setInput('');
    void executeRequest(request, true);
  }

  function retryFailedRequest() {
    if (failedRequest) {
      void executeRequest(failedRequest, false);
    }
  }

  async function stopGeneration() {
    const request = activeRequest;

    if (!request || isStopping) {
      return;
    }

    stopRequestedRef.current = true;
    setIsStopping(true);
    requestControllerRef.current?.abort();

    try {
      const result = await chatService.cancel(request.message_id);
      if (result.status === 'cancelled') {
        setNotice('本次生成已停止，未写入对话历史。');
      } else {
        setNotice('后端表示本次回答已经完成，正在恢复结果。');
        const recovery = () => {
          if (request.conversation_id) {
            void loadHistory(request.conversation_id);
          } else {
            void executeRequest(request, false);
          }
        };
        const waitUntilIdle = () => {
          if (sendingRef.current) {
            window.setTimeout(waitUntilIdle, 50);
          } else {
            recovery();
          }
        };
        window.setTimeout(waitUntilIdle, 0);
      }
    } catch (error) {
      setRequestError(`停止请求失败：${formatChatError(error)}`);
    }
  }

  async function loadHistory(targetConversationId = conversationId) {
    if (!targetConversationId || sendingRef.current || isHistoryLoading) {
      return;
    }

    setIsHistoryLoading(true);
    setRequestError('');
    setNotice('');

    try {
      const history = await chatService.history(targetConversationId);
      setConversationId(history.conversation_id);
      setMessages(mapHistoryToMessages(history));
      setConversations(chatService.listConversations());
      setNotice('已重新读取并核验当前会话历史。');
    } catch (error) {
      if (error instanceof ApiHttpError && error.status === 404) {
        chatService.forgetConversation(targetConversationId);
        setConversations(chatService.listConversations());
        if (targetConversationId === conversationId) {
          resetLocalConversation();
        }
        setRequestError('该对话已经失效，已从历史列表中移除。');
      } else {
        setRequestError(formatChatError(error));
      }
    } finally {
      setIsHistoryLoading(false);
    }
  }

  async function deleteConversation(targetConversationId = conversationId) {
    if (!targetConversationId || isDeleting || sendingRef.current) {
      return;
    }

    setIsDeleting(true);
    setRequestError('');

    try {
      await chatService.remove(targetConversationId);
      setConversations(chatService.listConversations());
      if (targetConversationId === conversationId) {
        resetLocalConversation();
      }
      setNotice('所选对话已删除。');
    } catch (error) {
      if (error instanceof ApiHttpError && error.status === 404) {
        chatService.forgetConversation(targetConversationId);
        setConversations(chatService.listConversations());
        setRequestError('该对话已经失效，已从历史列表中移除。');
      } else {
        setRequestError(formatChatError(error));
      }
    } finally {
      setIsDeleting(false);
      setConfirmDelete(false);
    }
  }

  async function clearAndResetSession() {
    if (sendingRef.current || isResetting) {
      return;
    }

    setIsResetting(true);
    setRequestError('');

    try {
      await chatService.endSession();
      setConversations([]);
      const nextSession = await chatService.startSession();
      setHealth(await chatService.health());
      setConnectionError('');
      resetLocalConversation();
      setNotice(
        `聊天画面已清空，新的学生会话已建立（${nextSession.expires_at} 到期）。`,
      );
    } catch (error) {
      setRequestError(formatChatError(error));
    } finally {
      setIsResetting(false);
    }
  }

  async function retryConnection() {
    setIsInitializing(true);
    setConnectionError('');
    setRequestError('');

    try {
      const [healthResult] = await Promise.all([
        chatService.health(),
        chatService.startSession(),
      ]);
      setHealth(healthResult);
      setConversations(chatService.listConversations());
      setNotice('已重新连接校园知识库服务。');
    } catch (error) {
      setConnectionError(formatChatError(error));
    } finally {
      setIsInitializing(false);
    }
  }

  function resetLocalConversation() {
    requestControllerRef.current?.abort();
    sendingRef.current = false;
    stopRequestedRef.current = false;
    setMessages([createWelcomeMessage()]);
    setConversationId(null);
    setInput('');
    setRequestError('');
    setFailedRequest(null);
    setActiveRequest(null);
    setIsSending(false);
    setIsStopping(false);
  }

  function startNewConversation() {
    if (sendingRef.current) {
      return;
    }
    resetLocalConversation();
    setNotice('已创建新的空白对话。');
    inputRef.current?.focus();
  }

  const isBusy =
    isInitializing ||
    isSending ||
    isHistoryLoading ||
    isResetting ||
    isDeleting;
  const chatPrompts = IS_DEMO
    ? mockChatPrompts
    : mockQuestions.map((question) => question.question);
  const serviceLabel = IS_DEMO
    ? isInitializing
      ? '正在准备本地 Mock'
      : '本地 Mock 可用'
    : isInitializing
      ? '正在创建学生会话'
      : connectionError
        ? '后端未连接'
        : health?.status === 'degraded'
          ? '服务降级可用'
          : '后端已连接';

  function handleResourceInvalidated() {
    if (conversationId && !sendingRef.current) {
      void loadHistory(conversationId);
    }
  }

  return (
    <div className="chat-page">
      <PageHeader
        eyebrow="OpenAPI 会话与结构化回答"
        title="AI 智能问答"
        description={
          IS_DEMO
            ? '本地 Mock 覆盖会话、回答状态、引用、附件和图片交互。'
            : '连接本机校园知识库，展示回答块、引用、附件、图片和降级状态。'
        }
        action={
          <button
            className="button button--outline"
            type="button"
            disabled={isBusy}
            onClick={() => void clearAndResetSession()}
          >
            {isResetting ? (
              <LoaderCircle className="spin" size={16} aria-hidden="true" />
            ) : (
              <RotateCcw size={16} aria-hidden="true" />
            )}
            {isResetting ? '正在重置…' : '清空并重置会话'}
          </button>
        }
      />

      <div className={`demo-banner${IS_DEMO ? '' : ' demo-banner--live'}`}>
        {IS_DEMO ? (
          <ShieldAlert size={19} aria-hidden="true" />
        ) : (
          <ShieldCheck size={19} aria-hidden="true" />
        )}
        <div>
          <strong>
            {IS_DEMO
              ? '当前为前端演示模式，尚未连接真实 AI 服务。'
              : '当前为本机后端联调模式，页面只连接配置的校园知识库服务。'}
          </strong>
          <span>
            {IS_DEMO
              ? '演示数据 · 非珠海科技学院官方办事信息。所有交互和图片均在本地 Mock 中完成。'
              : '模型密钥和数据库口令仅由后端读取，浏览器只持有短期学生会话令牌。'}
          </span>
        </div>
      </div>

      {connectionError && (
        <div className="chat-connection-error" role="alert">
          <ShieldAlert size={17} aria-hidden="true" />
          <span>{connectionError}</span>
          <button type="button" onClick={() => void retryConnection()}>
            重新连接
          </button>
        </div>
      )}

      <div className="chat-layout">
        <ChatSidebar
          prompts={chatPrompts}
          conversations={conversations}
          currentConversationId={conversationId}
          disabled={isBusy}
          isDemo={IS_DEMO}
          onNewConversation={startNewConversation}
          onSelectConversation={(id) => void loadHistory(id)}
          onDeleteConversation={deleteConversation}
          onSelectPrompt={sendQuestion}
        />

        <section className="chat-panel" aria-label="智能问答对话">
          <div className="chat-panel__header">
            <div className="assistant-identity">
              <span className="assistant-identity__avatar">
                <Bot size={20} aria-hidden="true" />
              </span>
              <div>
                <strong>校园服务助手</strong>
                <span>
                  <i aria-hidden="true" />
                  {serviceLabel}
                </span>
              </div>
            </div>
            <span className="chat-panel__mode">
              {IS_DEMO ? 'LOCAL MOCK' : 'LIVE'}
            </span>
          </div>

          <div className="chat-session-bar">
            <span>
              {conversationId
                ? `当前会话 ${conversationId.slice(0, 8)}…`
                : '尚未创建对话'}
            </span>
            <div>
              <button
                type="button"
                disabled={!conversationId || isBusy}
                onClick={() => void loadHistory()}
              >
                {isHistoryLoading ? (
                  <LoaderCircle className="spin" size={14} aria-hidden="true" />
                ) : (
                  <History size={14} aria-hidden="true" />
                )}
                重新读取
              </button>
              {confirmDelete ? (
                <>
                  <button
                    className="is-danger"
                    type="button"
                    disabled={isDeleting}
                    onClick={() => void deleteConversation()}
                  >
                    确认删除
                  </button>
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={() => setConfirmDelete(false)}
                  >
                    取消
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  disabled={!conversationId || isBusy}
                  onClick={() => setConfirmDelete(true)}
                >
                  <Trash2 size={14} aria-hidden="true" />
                  删除当前对话
                </button>
              )}
            </div>
          </div>

          <div className="chat-messages" aria-live="polite">
            {messages.map((message) => (
              <article
                className={`chat-message chat-message--${message.role}${
                  message.response ? ' chat-message--response' : ''
                }`}
                key={message.id}
              >
                <span className="chat-message__avatar">
                  {message.role === 'assistant' ? (
                    <Bot size={18} aria-hidden="true" />
                  ) : (
                    <UserRound size={18} aria-hidden="true" />
                  )}
                </span>
                <div className="chat-message__body">
                  <div className="chat-message__meta">
                    <strong>
                      {message.role === 'assistant' ? '校园服务助手' : '你'}
                    </strong>
                    {message.isDemo && <span>Mock 示例</span>}
                    {message.role === 'assistant' && message.response && (
                      <span>{message.response.status}</span>
                    )}
                  </div>

                  {message.response ? (
                    <ChatResponseView
                      response={message.response}
                      isDemo={Boolean(message.isDemo)}
                      optionsDisabled={isBusy}
                      onOptionSelect={sendQuestion}
                      onResourceInvalidated={handleResourceInvalidated}
                    />
                  ) : (
                    <div className="chat-message__content">
                      {message.content.split('\n\n').map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            ))}

            {isSending && (
              <article className="chat-message chat-message--assistant">
                <span className="chat-message__avatar">
                  <Bot size={18} aria-hidden="true" />
                </span>
                <div className="chat-message__body">
                  <div className="chat-message__meta">
                    <strong>校园服务助手</strong>
                    <span>{isStopping ? '正在停止' : '正在查询'}</span>
                  </div>
                  <div className="typing-indicator" aria-label="正在加载回答">
                    <i />
                    <i />
                    <i />
                    <span>正在查询校园资料并核验来源…</span>
                  </div>
                </div>
              </article>
            )}

            {notice && (
              <div className="chat-notice" role="status">
                <ShieldCheck size={16} aria-hidden="true" />
                {notice}
              </div>
            )}

            {requestError && (
              <div className="chat-error" role="alert">
                <EmptyState
                  title="本次操作未能完成"
                  description={requestError}
                  action={
                    failedRequest ? (
                      <button
                        className="button button--outline"
                        type="button"
                        disabled={isSending}
                        onClick={retryFailedRequest}
                      >
                        使用原消息重试
                      </button>
                    ) : undefined
                  }
                />
              </div>
            )}

            <div ref={messageEndRef} />
          </div>

          <ChatComposer
            input={input}
            inputRef={inputRef}
            disabled={isBusy}
            isSending={isSending}
            isStopping={isStopping}
            isDemo={IS_DEMO}
            onInputChange={setInput}
            onSend={sendQuestion}
            onStop={() => void stopGeneration()}
          />
        </section>
      </div>
    </div>
  );
}
