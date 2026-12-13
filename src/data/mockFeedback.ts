import type { FeedbackType } from '../types';

export const feedbackTypeOptions: Array<{
  value: FeedbackType;
  label: string;
}> = [
  { value: 'content-issue', label: '办事信息有误或缺失' },
  { value: 'feature-suggestion', label: '功能建议' },
  { value: 'experience', label: '服务体验反馈' },
];
