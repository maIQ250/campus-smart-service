import {
  CheckCircle2,
  ChevronRight,
  LoaderCircle,
  MessageSquareText,
  Send,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/common/PageHeader';
import { feedbackTypeOptions } from '../data/mockFeedback';
import { submitFeedback } from '../services/campusService';
import type { FeedbackFormData, FeedbackType } from '../types';

interface FormErrors {
  type?: string;
  satisfaction?: string;
  content?: string;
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

export function FeedbackPage() {
  const [form, setForm] = useState<FeedbackFormData>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  function updateField<K extends keyof FeedbackFormData>(
    field: K,
    value: FeedbackFormData[K],
  ) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function validate(): boolean {
    const nextErrors: FormErrors = {};

    if (!form.type) {
      nextErrors.type = '请选择反馈类型';
    }
    if (form.satisfaction < 1) {
      nextErrors.satisfaction = '请选择服务满意度';
    }
    if (!form.content.trim()) {
      nextErrors.content = '请填写建议内容';
    } else if (form.content.trim().length < 10) {
      nextErrors.content = '建议内容至少填写 10 个字';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError('');

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);

    try {
      await submitFeedback({
        ...form,
        content: form.content.trim(),
        contact: form.contact.trim(),
      });
      setSubmitted(true);
    } catch {
      setSubmitError('反馈提交失败，请稍后重试。');
    } finally {
      setIsSubmitting(false);
    }
  }

  function resetForm() {
    setForm(EMPTY_FORM);
    setErrors({});
    setSubmitted(false);
    setSubmitError('');
  }

  if (submitted) {
    return (
      <div className="feedback-page">
        <div className="feedback-success">
          <span className="feedback-success__icon">
            <CheckCircle2 size={34} strokeWidth={1.8} aria-hidden="true" />
          </span>
          <span className="feedback-success__eyebrow">提交成功</span>
          <h1>感谢你帮助完善校园服务</h1>
          <p>
            反馈已保存在当前浏览器的本地存储中。当前为前端演示提交，
            正式版本接入后会同步至项目团队。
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

          <div className="form-group">
            <label htmlFor="feedback-type">
              反馈类型 <span>*</span>
            </label>
            <div className="select-wrap">
              <select
                id="feedback-type"
                value={form.type}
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
              maxLength={500}
              value={form.content}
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
              <span>{form.content.length}/500</span>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="feedback-contact">联系方式（选填）</label>
            <input
              id="feedback-contact"
              type="text"
              value={form.contact}
              onChange={(event) => updateField('contact', event.target.value)}
              placeholder="邮箱或其他联系方式，便于后续沟通"
            />
          </div>

          {submitError && (
            <div className="form-submit-error" role="alert">
              {submitError}
            </div>
          )}

          <div className="feedback-form__footer">
            <p>
              <ShieldCheck size={16} aria-hidden="true" />
              演示环境仅在本地浏览器保存反馈，不会上传到服务器。
            </p>
            <button
              className="button button--primary"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <LoaderCircle
                  className="spin"
                  size={17}
                  aria-hidden="true"
                />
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
