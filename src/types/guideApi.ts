import type { components } from '../api/contract/schema';

type Schemas = components['schemas'];

export type ApiGuideCategory = Schemas['GuideCategory'];
export type ApiGuideSummary = Schemas['GuideSummary'];
export type ApiGuidePage = Schemas['GuidePage'];
export type ApiGuideSource = Schemas['GuideSource'];
export type ApiGuideDetail = Schemas['GuideDetail'];
export type ApiFeedbackRequest = Schemas['FeedbackRequest'];
export type ApiFeedbackReceipt = Schemas['FeedbackReceipt'];
