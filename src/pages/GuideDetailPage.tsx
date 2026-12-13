import {
  ArrowLeft,
  Bot,
  Building2,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  Clock3,
  ExternalLink,
  FileText,
  Link2,
  MapPin,
  Phone,
  ShieldAlert,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { EmptyState } from '../components/common/EmptyState';
import { StatusBadge } from '../components/common/StatusBadge';
import { guideCategoryLabels } from '../data/serviceCategories';
import {
  formatCampusError,
  getGuideById,
} from '../services/campusService';
import type { CampusGuide } from '../types';

function getSafeHttpUrl(value: string | null | undefined): string | null {
  if (!value) {
    return null;
  }
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:'
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

export function GuideDetailPage() {
  const { guideId } = useParams();
  const [guide, setGuide] = useState<CampusGuide | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryNonce, setRetryNonce] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    if (!guideId) {
      setGuide(null);
      setIsLoading(false);
      setError('');
      return () => {
        active = false;
        controller.abort();
      };
    }

    setGuide(null);
    setError('');
    setIsLoading(true);

    void getGuideById(guideId, controller.signal)
      .then((response) => {
        if (active) {
          setGuide(response.data);
        }
      })
      .catch((requestError: unknown) => {
        const message = formatCampusError(requestError);
        if (active && message) {
          setError(message);
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [guideId, retryNonce]);

  if (isLoading) {
    return (
      <div className="guide-detail-loading">
        <span />
        <span />
        <span />
        <div />
      </div>
    );
  }

  if (error) {
    return (
      <div className="guide-detail-page">
        <EmptyState
          title="办事指南加载失败"
          description={error}
          action={
            <div className="empty-state__actions">
              <button
                className="button button--primary"
                type="button"
                onClick={() => setRetryNonce((value) => value + 1)}
              >
                重新加载
              </button>
              <Link className="button button--outline" to="/guides">
                返回办事指南
              </Link>
            </div>
          }
        />
      </div>
    );
  }

  if (!guide) {
    return (
      <div className="guide-detail-page">
        <EmptyState
          title="指南不存在或已失效"
          description="该事项可能不存在、未发布、已下架，或必需资料暂时不可用。"
          action={
            <Link className="button button--primary" to="/guides">
              返回办事指南
            </Link>
          }
        />
      </div>
    );
  }

  const sourceUrl = getSafeHttpUrl(guide.sourceUrl);

  return (
    <div className="guide-detail-page">
      <nav className="breadcrumb" aria-label="面包屑">
        <Link to="/">首页</Link>
        <ChevronRight size={14} aria-hidden="true" />
        <Link to="/guides">办事指南</Link>
        <ChevronRight size={14} aria-hidden="true" />
        <span>{guide.title}</span>
      </nav>

      <section className="guide-detail-hero">
        <div className="guide-detail-hero__main">
          <div className="guide-detail-hero__badges">
            <span className="category-badge">
              {guideCategoryLabels[guide.category]}
            </span>
            <StatusBadge status={guide.status} />
          </div>
          <h1>{guide.title}</h1>
          <p>{guide.summary}</p>
        </div>
        <div className="guide-detail-hero__actions">
          <Link
            className="button button--primary"
            to={`/chat?q=${encodeURIComponent(`${guide.title}怎么办理？`)}`}
          >
            <Bot size={17} aria-hidden="true" />
            询问助手
          </Link>
          <Link
            className="button button--outline"
            to={`/feedback?guide_id=${encodeURIComponent(guide.id)}`}
          >
            <CircleHelp size={16} aria-hidden="true" />
            反馈问题
          </Link>
          <Link className="button button--outline" to="/guides">
            <ArrowLeft size={16} aria-hidden="true" />
            返回列表
          </Link>
        </div>
      </section>

      <div className="detail-verification-note">
        <ShieldAlert size={19} aria-hidden="true" />
        <div>
          <strong>
            {guide.status === 'needs-review'
              ? '当前条目尚待核实'
              : '当前条目已完成来源核实'}
          </strong>
          <span>
            {guide.status === 'needs-review'
              ? '未找到官方依据的字段统一显示“资料未说明”，请勿将其作为最终办事依据。'
              : '请同时确认官方来源是否已有更新。'}
          </span>
        </div>
      </div>

      <div className="guide-detail-layout">
        <div className="guide-detail-content">
          <section className="detail-section">
            <div className="detail-section__heading">
              <span>
                <FileText size={19} aria-hidden="true" />
              </span>
              <div>
                <h2>所需材料</h2>
                <p>材料清单应与官方办事说明保持一致</p>
              </div>
            </div>
            {guide.materials.length > 0 ? (
              <ul className="materials-list">
                {guide.materials.map((material, index) => (
                  <li key={`${material}-${index}`}>
                    <span>{String(index + 1).padStart(2, '0')}</span>
                    <div>
                      <strong>{material}</strong>
                      <small>请以官方最新要求为准</small>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="detail-empty">资料未说明</p>
            )}
          </section>

          <section className="detail-section">
            <div className="detail-section__heading">
              <span>
                <CheckCircle2 size={19} aria-hidden="true" />
              </span>
              <div>
                <h2>办理流程</h2>
                <p>按步骤查看办理路径</p>
              </div>
            </div>
            {guide.steps.length > 0 ? (
              <ol className="process-list">
                {guide.steps.map((step, index) => (
                  <li key={`${step}-${index}`}>
                    <span>{index + 1}</span>
                    <div>
                      <strong>{step}</strong>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="detail-empty">资料未说明</p>
            )}
          </section>

          <section className="detail-section">
            <div className="detail-section__heading">
              <span>
                <Building2 size={19} aria-hidden="true" />
              </span>
              <div>
                <h2>办理信息</h2>
                <p>地点、时间与联系方式</p>
              </div>
            </div>
            <div className="office-info-grid">
              <div>
                <MapPin size={19} aria-hidden="true" />
                <span>办理地点</span>
                <strong>{guide.location ?? '资料未说明'}</strong>
              </div>
              <div>
                <Clock3 size={19} aria-hidden="true" />
                <span>办理时间</span>
                <strong>{guide.officeHours ?? '资料未说明'}</strong>
              </div>
              <div>
                <Phone size={19} aria-hidden="true" />
                <span>联系方式</span>
                <strong>{guide.contact ?? '资料未说明'}</strong>
              </div>
            </div>
          </section>
        </div>

        <aside className="source-card">
          <div className="source-card__heading">
            <span>
              <Link2 size={19} aria-hidden="true" />
            </span>
            <div>
              <h2>信息来源</h2>
              <p>来源透明，便于后续核实</p>
            </div>
          </div>

          <dl>
            <div>
              <dt>来源名称</dt>
              <dd>{guide.sourceName}</dd>
            </div>
            <div>
              <dt>官方链接</dt>
              <dd>
                {sourceUrl ? (
                  <a href={sourceUrl} target="_blank" rel="noreferrer">
                    打开来源
                    <ExternalLink size={13} aria-hidden="true" />
                  </a>
                ) : (
                  '资料未提供'
                )}
              </dd>
            </div>
            <div>
              <dt>最近核实时间</dt>
              <dd>
                <CalendarClock size={15} aria-hidden="true" />
                {guide.lastVerifiedAt ?? '待核实'}
              </dd>
            </div>
            <div>
              <dt>核对状态</dt>
              <dd>
                <StatusBadge status={guide.status} />
              </dd>
            </div>
          </dl>

          {guide.sourceReferences.length > 0 && (
            <div className="source-card__references">
              <strong>参考来源</strong>
              {guide.sourceReferences.map((source, index) => {
                const referenceUrl = getSafeHttpUrl(source.url);
                return (
                  <div
                    className="guide-reference"
                    key={`${source.title}-${source.updatedAt ?? ''}-${index}`}
                  >
                    {referenceUrl ? (
                      <a href={referenceUrl} target="_blank" rel="noreferrer">
                        {source.title}
                        <ExternalLink size={13} aria-hidden="true" />
                      </a>
                    ) : (
                      <span>{source.title}</span>
                    )}
                    <small>
                      {[
                        source.section,
                        source.lineStart && source.lineEnd
                          ? `行 ${source.lineStart}-${source.lineEnd}`
                          : null,
                        source.updatedAt,
                      ]
                        .filter(Boolean)
                        .join(' · ') || '补充资料'}
                    </small>
                  </div>
                );
              })}
            </div>
          )}

          <div className="source-card__help">
            <CircleHelp size={18} aria-hidden="true" />
            <p>发现信息有误或掌握官方来源？欢迎提交反馈帮助完善。</p>
            <Link to={`/feedback?guide_id=${encodeURIComponent(guide.id)}`}>
              反馈问题
              <ChevronRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
