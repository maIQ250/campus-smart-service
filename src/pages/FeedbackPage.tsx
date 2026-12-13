import {
  CheckCircle2,
  ChevronRight,
  Link2,
  LoaderCircle,
  MessageSquareText,
  Send,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ApiHttpError } from '../api/errors';
import { PageHeader } from '../components/common/PageHeader';
import { feedbackTypeOptions } from '../data/mockFeedback';
import {
  API_MODE,
  formatCampusError,
  submitFeedback,
} from '../services/campusService';
import type {
  FeedbackFormData,
  FeedbackReceipt,
  FeedbackRequest,
  FeedbackType,
} from '../types';

interface FormErrors {
  type?: string;
  satisfaction?: string;
  content?: string;
  contact?: string;
  guideId?: string;
}

const EMPTY_FORM: FeedbackFormData = {
  type: 'content-issue',
  satisfaction: 0,
  content: '',
  contact: '',
};

const satisfactionLabels: Record<number, string> = {
  1: '很不满意',
  2: '不太满意',
  3: '一般',
  4: '比较满意',
  5: '非常满意',
};

function countCodePoints(value: string): number {
  return Array.from(value).length;
}

export function FeedbackPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [form, setForm] = useState<FeedbackFormData>(EMPTY_FORM);
  const [guideId, setGuideId] = useState<string | null>(
    searchParams.get('guide_id'),
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [receipt, setReceipt] = useState<FeedbackReceipt | null>(null);
  const pendingRequestRef = useRef<FeedbackRequest | null>(null);
  const submittingRef = useRef(false);
  const guideIdParam = searchParams.get('guide_id');

  useEffect(() => {
    setGuideId(guideIdParam);
    pendingRequestRef.current = null;
  }, [guideIdParam]);

  function discardPendingRequest() {
    pendingRequestRef.current = null;
  }

  function updateField<K extends keyof FeedbackFormData>(
    field: K,
    value: FeedbackFormData[K],
  ) {
    if (submittingRef.current) {
      return;
    }
    discardPendingRequest();
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setSubmitError('');
  }

  function removeGuideAssociation() {
    if (submittingRef.current) {
      return;
    }
    discardPendingRequest();
    setGuideId(null);
    setErrors((current) => ({ ...current, guideId: undefined }));
    const next = new URLSearchParams(searchParams);
    next.delete('guide_id');
    setSearchParams(next, { replace: true });
  }

  function validate(): boolean {
    const nextErrors: FormErrors = {};
    const contentLength = countCodePoints(form.content.trim());
    const contactLength = countCodePoints(form.contact.trim());

    if (!form.type) {
      nextErrors.type = '请选择反馈类型';
    }
    if (
      !Number.isInteger(form.satisfaction) ||
      form.satisfaction < 1 ||
      form.satisfaction > 5
    ) {
      nextErrors.satisfaction = '请选择 1～5 星的服务满意度';
    }
    if (contentLength < 10 || contentLength > 500) {
      nextErrors.content = '建议内容需为 10～500 个字符';
    }
    if (contactLength > 100) {
      nextErrors.contact = '联系方式不能超过 100 个字符';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function createFeedbackRequest(): FeedbackRequest {
    const existing = pendingRequestRef.current;
    if (existing) {
      return existing;
    }

    const request: FeedbackRequest = {
      submissionId: crypto.randomUUID(),
      type: form.type,
      satisfaction: form.satisfaction,
      content: form.content.trim(),
      contact: form.contact.trim() || null,
      guideId,
    };
    pendingRequestRef.current = request;
    return request;
  }

  function applyServerFieldErrors(error: ApiHttpError) {
    const nextErrors: FormErrors = {};

    for (const field of error.detail.fields) {
      if (field.path === 'type') {
        nextErrors.type = field.message;
      } else if (field.path === 'satisfaction') {
        nextErrors.satisfaction = field.message;
      } else if (field.path === 'content') {
        nextErrors.content = field.message;
      } else if (field.path === 'contact') {
        nextErrors.contact = field.message;
      } else if (field.path === 'guide_id') {
        nextErrors.guideId = '关联指南已失效，请取消关联后重新提交。';
      }
    }

    setErrors((current) => ({ ...current, ...nextErrors }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current || !validate()) {
      return;
    }

    const request = createFeedbackRequest();
    submittingRef.current = true;
    setIsSubmitting(true);
    setSubmitError('');

    try {
      const response = await submitFeedback(request);
      setReceipt(response.data);
      pendingRequestRef.current = null;
    } catch (error) {
      if (error instanceof ApiHttpError) {
        applyServerFieldErrors(error);
        if (error.detail.code === 'submission_id_reused') {
          pendingRequestRef.current = null;
          setSubmitError('该提交编号已用于其他内容，请核对后重新提交。');
        } else {
          setSubmitError(formatCampusError(error));
        }
      } else {
        setSubmitError(formatCampusError(error));
      }
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  function resetForm() {
    setForm(EMPTY_FORM);
    setGuideId(null);
    setErrors({});
    setReceipt(null);
    setSubmitError('');
    pendingRequestRef.current = null;
    const next = new URLSearchParams(searchParams);
    next.delete('guide_id');
    setSearchParams(next, { replace: true });
  }

  if (receipt) {
    const submittedAt = new Date(receipt.submittedAt);
    return (
      <div className="feedback-page">
        <div className="feedback-success">
          <span className="feedback-success__icon">
            <CheckCircle2 size={34} strokeWidth={1.8} aria-hidden="true" />
          </span>
          <span className="feedback-success__eyebrow">本系统已收到反馈</span>
          <h1>感谢你帮助完善校园服务</h1>
          <p>
            回执号：{receipt.id}
            <br />
            提交时间：
            {Number.isNaN(submittedAt.getTime())
              ? receipt.submittedAt
              : submittedAt.toLocaleString('zh-CN', {
                  timeZone: 'Asia/Shanghai',
                })}
          </p>
          <p className="feedback-success__notice">
            学生团队创新实践项目 · 非学校官方平台。本回执仅表示系统收到反馈，
            不代表学校已受理。
          </p>
          <div className="feedback-success__actions">
            <button
              className="button button--primary"
              type="button"
              onClick={resetForm}
            >
              继续提交反馈
            </button>
            <Link className="button button--outline" to="/">
              返回首页
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="feedback-page">
      <PageHeader
        eyebrow="共建校园服务"
        title="意见反馈"
        description="告诉我们信息问题、功能建议或使用体验，帮助平台持续改进。"
      />

      <div className="feedback-layout">
        <form className="feedback-form" onSubmit={handleSubmit} noValidate>
          <div className="form-section-heading">
            <span>
              <MessageSquareText size={20} aria-hidden="true" />
            </span>
            <div>
              <h2>反馈内容</h2>
              <p>带 * 的项目为必填项</p>
            </div>
          </div>

          {guideId && (
            <div className="feedback-guide-link">
              <Link2 size={17} aria-hidden="true" />
              <div>
                <strong>关联办事指南</strong>
                <span>{guideId}</span>
              </div>
              <button
                type="button"
                aria-label="取消关联指南"
                disabled={isSubmitting}
                onClick={removeGuideAssociation}
              >
                <X size={15} aria-hidden="true" />
              </button>
            </div>
          )}
          {errors.guideId && <p className="field-error">{errors.guideId}</p>}

          <div className="form-group">
            <label htmlFor="feedback-type">
              反馈类型 <span>*</span>
            </label>
            <div className="select-wrap">
              <select
                id="feedback-type"
                value={form.type}
                disabled={isSubmitting}
                onChange={(event) =>
                  updateField('type', event.target.value as FeedbackType)
                }
              >
                {feedbackTypeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronRight size={16} aria-hidden="true" />
            </div>
            {errors.type && <p className="field-error">{errors.type}</p>}
          </div>

          <fieldset className="form-group rating-field">
            <legend>
              服务体验评价 <span>*</span>
            </legend>
            <p>请选择你的整体满意度</p>
            <div className="rating-options">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  className={form.satisfaction >= rating ? 'is-active' : ''}
                  key={rating}
                  type="button"
                  disabled={isSubmitting}
                  aria-label={`${rating} 星，${satisfactionLabels[rating]}`}
                  aria-pressed={form.satisfaction === rating}
                  onClick={() => updateField('satisfaction', rating)}
                >
                  <Star size={24} aria-hidden="true" />
                  <span>{rating}</span>
                </button>
              ))}
            </div>
            {form.satisfaction > 0 && (
              <span className="rating-label">
                {satisfactionLabels[form.satisfaction]}
              </span>
            )}
            {errors.satisfaction && (
              <p className="field-error">{errors.satisfaction}</p>
            )}
          </fieldset>

          <div className="form-group">
            <label htmlFor="feedback-content">
              建议内容 <span>*</span>
            </label>
            <textarea
              id="feedback-content"
              rows={7}
              value={form.content}
              disabled={isSubmitting}
              onChange={(event) => updateField('content', event.target.value)}
              placeholder="请描述你遇到的问题、想补充的信息或功能建议……"
              aria-invalid={Boolean(errors.content)}
            />
            <div className="field-meta">
              {errors.content ? (
                <p className="field-error">{errors.content}</p>
              ) : (
                <span>请勿填写身份证号、账号密码等敏感信息</span>
              )}
              <span>{countCodePoints(form.content.trim())}/500</span>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="feedback-contact">联系方式（选填）</label>
            <input
              id="feedback-contact"
              type="text"
              value={form.contact}
              disabled={isSubmitting}
              onChange={(event) => updateField('contact', event.target.value)}
              placeholder="邮箱或其他联系方式，便于后续沟通"
              aria-invalid={Boolean(errors.contact)}
            />
            <div className="field-meta">
              {errors.contact ? (
                <p className="field-error">{errors.contact}</p>
              ) : (
                <span>最多 100 个字符，请勿填写密码或验证码</span>
              )}
              <span>{countCodePoints(form.contact.trim())}/100</span>
            </div>
          </div>

          {submitError && (
            <div className="form-submit-error" role="alert">
              {submitError}
            </div>
          )}

          <div className="feedback-form__footer">
            <p>
              <ShieldCheck size={16} aria-hidden="true" />
              {API_MODE === 'mock'
                ? 'Mock 模式仅保存到当前浏览器，不会提交到服务器。'
                : '反馈发送到当前配置的本机后端，页面不保存反馈正文。'}
            </p>
            <button
              className="button button--primary"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <LoaderCircle className="spin" size={17} aria-hidden="true" />
              ) : (
                <Send size={17} aria-hidden="true" />
              )}
              {isSubmitting ? '正在提交…' : '提交反馈'}
            </button>
          </div>
        </form>

        <aside className="feedback-aside">
          <div className="feedback-aside__card">
            <span className="feedback-aside__number">01</span>
            <h2>反馈会如何使用？</h2>
            <p>
              项目团队将整理反馈中的信息缺失、来源线索与功能建议，用于后续资料核实和产品迭代。
            </p>
          </div>
          <div className="feedback-aside__card feedback-aside__card--blue">
            <span className="feedback-aside__number">02</span>
            <h2>关于信息更正</h2>
            <p>
              如你能提供学校官方网页或通知链接，请在建议内容中一并说明，方便团队核验。
            </p>
          </div>
          <div className="feedback-aside__notice">
            学生团队创新实践项目 · 非学校官方平台。紧急校务问题请直接联系学校相关部门。
          </div>
        </aside>
      </div>
    </div>
  );
}
