import type {
  ChatAttachment,
  ChatImage,
  ChatResponse,
  ChatStatus,
  Source,
} from '../types/chatApi';

export interface StatusDisplay {
  label: string;
  description: string;
  tone: 'success' | 'info' | 'warning' | 'neutral' | 'degraded';
}

export interface DisplaySource {
  source: Source;
  citationNumber: number;
}

export interface ChatDisplayModel {
  status: StatusDisplay;
  sources: DisplaySource[];
  images: ChatImage[];
  attachments: ChatAttachment[];
  warnings: string[];
}

const statusContent: Record<ChatStatus, StatusDisplay> = {
  answered: {
    label: '已依据资料回答',
    description: '回答由可追溯资料支持，请结合实际通知核实。',
    tone: 'success',
  },
  clarify: {
    label: '需要补充信息',
    description: '需要补充校区或适用对象后才能继续。',
    tone: 'info',
  },
  conflict: {
    label: '资料存在冲突',
    description: '不同来源给出了不一致的信息，请优先核对官方通知。',
    tone: 'warning',
  },
  no_evidence: {
    label: '暂无可靠依据',
    description: '知识库没有足够证据，不将猜测作为学校规定展示。',
    tone: 'neutral',
  },
  evidence_only: {
    label: '仅展示可核验原文',
    description: '当前处于降级模式，不生成超出原文的新结论。',
    tone: 'degraded',
  },
};

const warningLabels: Record<string, string> = {
  scope_ambiguous: '问题适用范围不明确',
  source_conflict: '不同来源之间存在冲突',
  no_query_vector: '本次仅使用关键词检索',
  embedding_unavailable: '向量检索暂时不可用',
  model_unavailable: '回答模型不可用，已降级为原文展示',
  privacy_local: '本次请求仅在本地处理',
  verification_failed: '生成内容未通过证据核验',
};

export function createChatDisplayModel(
  response: ChatResponse,
): ChatDisplayModel {
  const sourceById = new Map(response.sources.map((source) => [source.id, source]));
  const citationNumbers = new Map<string, number>();

  for (const block of response.blocks) {
    for (const sourceId of block.source_ids) {
      if (sourceById.has(sourceId) && !citationNumbers.has(sourceId)) {
        citationNumbers.set(sourceId, citationNumbers.size + 1);
      }
    }
  }

  for (const source of response.sources) {
    if (!citationNumbers.has(source.id)) {
      citationNumbers.set(source.id, citationNumbers.size + 1);
    }
  }

  const sources = [...citationNumbers.entries()]
    .map(([sourceId, citationNumber]) => {
      const source = sourceById.get(sourceId);
      return source ? { source, citationNumber } : null;
    })
    .filter((entry): entry is DisplaySource => entry !== null);

  const referencedImages = response.images.filter((image) =>
    response.blocks.some(
      (block) =>
        block.image_ref_ids.includes(image.image_ref_id) &&
        block.source_ids.includes(image.source_id),
    ),
  );
  const citedSourceIds = new Set(sources.map((entry) => entry.source.id));
  const referencedAttachments = (response.attachments ?? []).filter(
    (attachment) => citedSourceIds.has(attachment.source_id),
  );

  return {
    status: statusContent[response.status],
    sources,
    images: referencedImages,
    attachments: referencedAttachments,
    warnings: response.warnings
      .filter((warning) => warning in warningLabels)
      .map((warning) => warningLabels[warning]),
  };
}

export function getCitationNumber(
  display: ChatDisplayModel,
  sourceId: string,
): number | null {
  return (
    display.sources.find((entry) => entry.source.id === sourceId)
      ?.citationNumber ?? null
  );
}

export function getSafeHttpUrl(
  value: string | null | undefined,
): string | null {
  if (!value) {
    return null;
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
      ? parsed.toString()
      : null;
  } catch {
    return null;
  }
}

export function chatResponseText(response: ChatResponse): string {
  return response.blocks.map((block) => block.text).join('\n\n');
}
