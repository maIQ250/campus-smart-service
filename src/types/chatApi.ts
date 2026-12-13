import type { components } from '../api/contract/schema';

type Schemas = components['schemas'];

export type ApiMode = 'mock' | 'live';
export type ApiError = Schemas['ApiError'];
export type Health = Schemas['Health'];
export type Session = Schemas['Session'];
export type ChatRequest = Schemas['ChatRequest'];
export type AnswerBlock = Schemas['AnswerBlock'];
export type Source = Schemas['Source'];
export type ChatImage = Schemas['ChatImage'];
export type ChatAttachment = Schemas['ChatAttachment'];
export type HandbookReference = Schemas['HandbookReference'];
export type ChatResponse = Schemas['ChatResponse'];
export type ChatStatus = ChatResponse['status'];
export type CancelRequest = Schemas['CancelRequest'];
export type CancelResult = Schemas['CancelResult'];
export type Conversation = Schemas['Conversation'];
export type ConversationTurn = Conversation['turns'][number];

export type ImageSize = 'thumbnail' | 'full';

export interface ChatUiMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  response?: ChatResponse;
  isDemo?: boolean;
}

export interface LocalChatHistoryItem {
  conversation_id: string;
  title: string;
  updated_at: string;
  turn_count: number;
}
