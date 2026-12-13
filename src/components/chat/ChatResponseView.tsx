import {
  AlertTriangle,
  BookCheck,
  CircleHelp,
  ExternalLink,
  FileWarning,
  ListChecks,
} from 'lucide-react';
import {
  createChatDisplayModel,
  getCitationNumber,
  getSafeHttpUrl,
  type DisplaySource,
} from '../../api/chatAdapter';
import type { ChatResponse, Source } from '../../types/chatApi';
import { AttachmentDownload } from './AttachmentDownload';
import { AuthenticatedChatImage } from './AuthenticatedChatImage';

interface ChatResponseViewProps {
  response: ChatResponse;
  isDemo: boolean;
  optionsDisabled: boolean;
  onOptionSelect: (option: string) => void;
  onResourceInvalidated: () => void;
}

function formatCollectedAt(source: Source): string {
  const collected = new Date(source.collected_at);
  if (!Number.isNaN(collected.getTime())) {
    return `收录于 ${collected.toLocaleDateString('zh-CN')}`;
  }

  return '收录日期未知';
}

function SourceCard({
  displaySource,
  responseId,
  isDemo,
  attachments,
  onResourceInvalidated,
}: {
  displaySource: DisplaySource;
  responseId: string;
  isDemo: boolean;
  attachments: ChatResponse['attachments'];
  onResourceInvalidated: () => void;
}) {
  const { source, citationNumber } = displaySource;
  const safeUrl = getSafeHttpUrl(source.url);
  const sourceDomId = `source-${responseId}-${source.id}`;

  return (
    <article
      className="chat-source-card"
      id={sourceDomId}
      tabIndex={-1}
    >
      <div className="chat-source-card__index">{citationNumber}</div>
      <div className="chat-source-card__body">
        <div className="chat-source-card__heading">
          <div>
            <strong>{source.title}</strong>
            <span>
              {source.publisher} · {source.department}
            </span>
          </div>
          {source.evidence_type === 'image_transcript' && (
            <span className="chat-source-card__type">图片转录</span>
          )}
        </div>
        <p>{source.excerpt}</p>
        <div className="chat-source-card__meta">
          <span>
            {source.published_at
              ? `发布于 ${source.published_at}`
              : '发布日期未知'}
          </span>
          <span>{formatCollectedAt(source)}</span>
          <span>{source.campus}</span>
          {source.section && <span>{source.section}</span>}
          {source.source_type === 'markdown' && (
            <span>
              手册行号{' '}
              {source.line_start && source.line_end
                ? `${source.line_start}-${source.line_end}`
                : '未知'}
            </span>
          )}
          <span>
            {source.evidence_type === 'image_transcript'
              ? '图片转录证据'
              : '原文证据'}
          </span>
          {source.deadline_passed && <span className="is-warning">办理已截止</span>}
          {isDemo && (
            <span className="is-demo">演示数据 · 非珠海科技学院官方办事信息</span>
          )}
        </div>
        {source.citations && source.citations.length > 0 && (
          <div className="chat-source-card__citations">
            {source.citations.map((citation) => {
              const citationUrl = getSafeHttpUrl(citation.url);
              return citationUrl ? (
                <a
                  key={`${citation.code}-${citation.label}`}
                  href={citationUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <strong>{citation.code}</strong>
                  {citation.label}
                  <ExternalLink size={12} aria-hidden="true" />
                </a>
              ) : (
                <span key={`${citation.code}-${citation.label}`}>
                  <strong>{citation.code}</strong>
                  {citation.label}
                </span>
              );
            })}
          </div>
        )}
        {safeUrl ? (
          <a href={safeUrl} target="_blank" rel="noreferrer">
            查看原始来源
            <ExternalLink size={13} aria-hidden="true" />
          </a>
        ) : source.url ? (
          <span className="chat-source-card__unsafe">来源链接未通过安全校验</span>
        ) : null}
        {attachments && attachments.length > 0 && (
          <div className="chat-source-card__attachments">
            {attachments.map((attachment) => (
              <AttachmentDownload
                key={attachment.attachment_ref_id}
                attachment={attachment}
                isDemo={isDemo}
                onResourceInvalidated={onResourceInvalidated}
              />
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

export function ChatResponseView({
  response,
  isDemo,
  optionsDisabled,
  onOptionSelect,
  onResourceInvalidated,
}: ChatResponseViewProps) {
  const display = createChatDisplayModel(response);

  function revealSource(sourceId: string) {
    const sourceElement = document.getElementById(
      `source-${response.request_id}-${sourceId}`,
    );
    sourceElement?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    sourceElement?.focus({ preventScroll: true });
  }

  return (
    <div className={`chat-response chat-response--${display.status.tone}`}>
      <div className="chat-response__status">
        {response.status === 'conflict' || response.status === 'no_evidence' ? (
          <FileWarning size={16} aria-hidden="true" />
        ) : response.status === 'clarify' ? (
          <CircleHelp size={16} aria-hidden="true" />
        ) : (
          <BookCheck size={16} aria-hidden="true" />
        )}
        <div>
          <strong>{display.status.label}</strong>
          <span>{display.status.description}</span>
        </div>
      </div>

      <div className="chat-response__blocks">
        {response.blocks.map((block, index) => (
          <div className="answer-block" key={`${block.text}-${index}`}>
            <p>{block.text}</p>
            {block.source_ids.length > 0 && (
              <div className="answer-block__citations" aria-label="本段引用来源">
                {block.source_ids.map((sourceId) => {
                  const citationNumber = getCitationNumber(display, sourceId);
                  return (
                    <button
                      key={sourceId}
                      type="button"
                      onClick={() => revealSource(sourceId)}
                    >
                      引用 [{citationNumber ?? sourceId.replace(/^S/, '')}]
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>

      {display.warnings.length > 0 && (
        <div className="chat-response__warnings">
          <AlertTriangle size={16} aria-hidden="true" />
          <div>
            {display.warnings.map((warning) => (
              <span key={warning}>{warning}</span>
            ))}
          </div>
        </div>
      )}

      {display.images.length > 0 && (
        <div className="chat-response__images">
          {display.images.map((image) => (
            <AuthenticatedChatImage
              key={image.image_ref_id}
              image={image}
              isDemo={isDemo}
              onResourceInvalidated={onResourceInvalidated}
            />
          ))}
        </div>
      )}

      {display.sources.length > 0 && (
        <section className="chat-source-list" aria-label="回答引用来源">
          <h3>
            <ListChecks size={17} aria-hidden="true" />
            资料来源
          </h3>
          {display.sources.map((displaySource) => (
            <SourceCard
              key={displaySource.source.id}
              displaySource={displaySource}
              responseId={response.request_id}
              isDemo={isDemo}
              attachments={display.attachments.filter(
                (attachment) => attachment.source_id === displaySource.source.id,
              )}
              onResourceInvalidated={onResourceInvalidated}
            />
          ))}
        </section>
      )}

      {response.options.length > 0 && (
        <div className="chat-response__options">
          <span>请选择或直接补充文字：</span>
          <div>
            {response.options.map((option) => (
              <button
                key={option}
                type="button"
                disabled={optionsDisabled}
                onClick={() => onOptionSelect(option)}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
