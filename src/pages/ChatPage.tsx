import {
  ArrowUp,
  Bot,
  BookOpenText,
  ExternalLink,
  MessageCircleMore,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  UserRound,
} from 'lucide-react';
import {
  FormEvent,
  KeyboardEvent,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { EmptyState } from '../components/common/EmptyState';
import { PageHeader } from '../components/common/PageHeader';
import { mockQuestions } from '../data/mockQuestions';
import { getAIAnswer } from '../services/campusService';
import type { ChatMessage } from '../types';

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    '你好，我是校园服务演示助手。你可以询问成绩、学籍、图书馆、校园卡或新生报到等事项。\n\n当前仅使用本地模拟数据进行关键词匹配，未连接真实 AI 服务。',
  timestamp: new Date().toISOString(),
  relatedGuides: [],
  isDemo: true,
};

function createMessageId(): string {
  return crypto.randomUUID();
}

export function ChatPage() {
  const [searchParams] = useSearchParams();
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState(searchParams.get('q') ?? '');
  const [isLoading, setIsLoading] = useState(false);
  const [requestError, setRequestError] = useState('');
  const messageEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({
      behavior: messages.length > 1 ? 'smooth' : 'instant',
      block: 'end',
    });
  }, [messages, isLoading]);

  async function sendQuestion(question: string) {
    const trimmed = question.trim();

    if (!trimmed || isLoading) {
      return;
    }

    const userMessage: ChatMessage = {
      id: createMessageId(),
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
      relatedGuides: [],
    };

    setMessages((current) => [...current, userMessage]);
    setInput('');
    setRequestError('');
    setIsLoading(true);

    try {
      const response = await getAIAnswer(trimmed);
      const answer: ChatMessage = {
        id: createMessageId(),
        role: 'assistant',
        content: response.data.content,
        timestamp: new Date().toISOString(),
        relatedGuides: response.data.relatedGuides,
        sources: response.data.sources,
        isDemo: true,
      };

      setMessages((current) => [...current, answer]);
    } catch {
      setRequestError('演示问答暂时不可用，请稍后重试。');
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendQuestion(input);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (
      event.key === 'Enter' &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      void sendQuestion(input);
    }
  }

  function clearConversation() {
    setMessages([{ ...WELCOME_MESSAGE, timestamp: new Date().toISOString() }]);
    setInput('');
    setRequestError('');
    setIsLoading(false);
    inputRef.current?.focus();
  }

  return (
    <div className="chat-page">
      <PageHeader
        eyebrow="本地关键词匹配演示"
        title="AI 智能问答"
        description="描述你的校园办事问题，助手会从本地指南库中查找可能相关的条目。"
        action={
          <button
            className="button button--outline"
            type="button"
            onClick={clearConversation}
          >
            <RotateCcw size={16} aria-hidden="true" />
            清空对话
          </button>
        }
      />

      <div className="demo-banner">
        <ShieldAlert size={19} aria-hidden="true" />
        <div>
          <strong>当前为前端演示模式，尚未连接真实 AI 服务。</strong>
          <span>回答由本地关键词匹配生成，不代表学校官方答复。</span>
        </div>
      </div>

      <div className="chat-layout">
        <aside className="quick-questions">
          <div className="quick-questions__heading">
            <MessageCircleMore size={18} aria-hidden="true" />
            <div>
              <strong>常见问题</strong>
              <span>点击即可提问</span>
            </div>
          </div>
          <div className="quick-questions__list">
            {mockQuestions.map((item) => (
              <button
                key={item.id}
                type="button"
                disabled={isLoading}
                onClick={() => void sendQuestion(item.question)}
              >
                {item.question}
                <ArrowUp className="quick-questions__arrow" size={15} />
              </button>
            ))}
          </div>
          <div className="quick-questions__note">
            <Sparkles size={16} aria-hidden="true" />
            <span>最多返回 3 个相关指南，并标注资料来源。</span>
          </div>
        </aside>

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
                  本地模拟在线
                </span>
              </div>
            </div>
            <span className="chat-panel__mode">DEMO</span>
          </div>

          <div className="chat-messages" aria-live="polite">
            {messages.map((message) => (
              <article
                className={`chat-message chat-message--${message.role}`}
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
                    {message.isDemo && <span>演示回答</span>}
                  </div>
                  <div className="chat-message__content">
                    {message.content.split('\n\n').map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>

                  {message.relatedGuides.length > 0 && (
                    <div className="related-guides">
                      <div className="related-guides__heading">
                        <BookOpenText size={16} aria-hidden="true" />
                        相关办事指南
                      </div>
                      {message.relatedGuides.map((guide) => (
                        <Link key={guide.id} to={`/guides/${guide.id}`}>
                          <div>
                            <strong>{guide.title}</strong>
                            <span>{guide.summary}</span>
                          </div>
                          <ArrowUp size={16} aria-hidden="true" />
                        </Link>
                      ))}
                    </div>
                  )}

                  {message.sources && message.sources.length > 0 && (
                    <div className="source-list">
                      <span>资料来源</span>
                      {message.sources.map((source) => (
                        <div key={`${message.id}-${source.title}`}>
                          {source.url ? (
                            <a
                              href={source.url}
                              target="_blank"
                              rel="noreferrer"
                            >
                              {source.title}
                              <ExternalLink size={13} aria-hidden="true" />
                            </a>
                          ) : (
                            <strong>{source.title}</strong>
                          )}
                          <small>
                            {source.updatedAt
                              ? `更新于 ${source.updatedAt}`
                              : '暂无核实时间'}
                          </small>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            ))}

            {isLoading && (
              <article className="chat-message chat-message--assistant">
                <span className="chat-message__avatar">
                  <Bot size={18} aria-hidden="true" />
                </span>
                <div className="chat-message__body">
                  <div className="chat-message__meta">
                    <strong>校园服务助手</strong>
                    <span>正在匹配</span>
                  </div>
                  <div className="typing-indicator" aria-label="正在加载回答">
                    <i />
                    <i />
                    <i />
                    <span>正在检索本地指南库…</span>
                  </div>
                </div>
              </article>
            )}

            {requestError && (
              <div className="chat-error" role="alert">
                <EmptyState
                  title="本次回答未能完成"
                  description={requestError}
                  action={
                    <button
                      className="button button--outline"
                      type="button"
                      onClick={() => void sendQuestion(messages.at(-1)?.content ?? '')}
                    >
                      重新尝试
                    </button>
                  }
                />
              </div>
            )}

            <div ref={messageEndRef} />
          </div>

          <div className="chat-composer">
            <form onSubmit={handleSubmit}>
              <label className="sr-only" htmlFor="chat-input">
                输入校园服务问题
              </label>
              <textarea
                id="chat-input"
                ref={inputRef}
                rows={2}
                value={input}
                disabled={isLoading}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="例如：图书馆借阅需要准备什么？"
              />
              <button
                className="chat-send"
                type="submit"
                aria-label="发送问题"
                disabled={isLoading || !input.trim()}
              >
                <ArrowUp size={19} aria-hidden="true" />
              </button>
            </form>
            <p>Enter 发送 · Shift + Enter 换行 · 回答内容仅用于功能演示</p>
          </div>
        </section>
      </div>
    </div>
  );
}
