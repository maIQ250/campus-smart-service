// 由 openapi.yaml 生成，修改契约后执行 npm run generate。
import type { components } from "./schema";
type Api = components["schemas"];

export const questions = {
  "question": {
    "conversation_id": null,
    "message_id": "00000000-0000-4000-8000-000000000002",
    "message": "校园卡丢了，去哪里补办？"
  },
  "followUp": {
    "conversation_id": "00000000-0000-4000-8000-000000000003",
    "message_id": "00000000-0000-4000-8000-000000000004",
    "message": "东校区"
  }
} satisfies Record<string, Api["ChatRequest"]>;
export const guidePages = {
  "cards": {
    "items": [
      {
        "id": "campus-card-services",
        "title": "校园卡补办（示例）",
        "category": "campus-life",
        "summary": "查询补办材料与窗口。",
        "location": "东校区服务大厅一楼 3 号窗口",
        "office_hours": null,
        "status": "needs-review"
      }
    ],
    "total": 1,
    "limit": 20,
    "offset": 0
  },
  "empty": {
    "items": [],
    "total": 0,
    "limit": 20,
    "offset": 0
  }
} satisfies Record<string, Api["GuidePage"]>;
export const cardGuide = {
  "id": "campus-card-services",
  "title": "校园卡补办（示例）",
  "category": "campus-life",
  "summary": "查询补办材料与窗口。",
  "location": "东校区服务大厅一楼 3 号窗口",
  "office_hours": null,
  "status": "needs-review",
  "materials": [
    "学生证",
    "申请表"
  ],
  "steps": [
    "准备学生证和申请表",
    "前往示例窗口办理"
  ],
  "contact": null,
  "source_name": "示例大学校园卡中心",
  "source_url": "https://example.org/card",
  "last_verified_at": null,
  "source_references": [],
  "tags": [
    "校园卡",
    "补办"
  ]
} satisfies Api["GuideDetail"];
export const feedbackIssue = {
  "submission_id": "00000000-0000-4000-8000-000000000021",
  "type": "content-issue",
  "satisfaction": 4,
  "content": "建议补充校园卡服务窗口的办公时间。",
  "contact": "",
  "guide_id": "campus-card-services"
} satisfies Api["FeedbackRequest"];
export const feedbackReceipt = {
  "id": "00000000-0000-4000-8000-000000000022",
  "submitted_at": "2026-12-13T10:00:00+08:00"
} satisfies Api["FeedbackReceipt"];
export const feedbackConflict = {
  "request_id": "00000000-0000-4000-8000-000000000023",
  "code": "submission_id_reused",
  "message": "提交编号已用于其他反馈。",
  "retryable": false,
  "fields": []
} satisfies Api["ApiError"];
export const replies = {
  "answered": {
    "request_id": "00000000-0000-4000-8000-000000000009",
    "conversation_id": "00000000-0000-4000-8000-000000000003",
    "message_id": "00000000-0000-4000-8000-000000000004",
    "answered_at": "2026-12-13T10:00:08+08:00",
    "status": "answered",
    "blocks": [
      {
        "text": "请到东校区学生服务中心一楼 3 号窗口补办。",
        "source_ids": [
          "S1"
        ],
        "image_ref_ids": [
          "00000000-0000-4000-8000-000000000008"
        ]
      }
    ],
    "sources": [
      {
        "id": "S1",
        "document_id": "00000000-0000-4000-8000-000000000005",
        "version_id": "00000000-0000-4000-8000-000000000006",
        "chunk_id": "00000000-0000-4000-8000-000000000007",
        "title": "校园卡补办指南（示例）",
        "source_type": "website",
        "publisher": "示例大学",
        "department": "校园卡中心",
        "url": "https://example.org/card",
        "published_at": "2026-09-01",
        "collected_at": "2026-12-12T09:30:00+08:00",
        "deadline_at": null,
        "deadline_passed": false,
        "valid_until": null,
        "campus": "东校区",
        "section": "补办地点",
        "page": null,
        "evidence_type": "image_transcript",
        "excerpt": "东校区学生服务中心一楼 3 号窗口。"
      }
    ],
    "images": [
      {
        "image_ref_id": "00000000-0000-4000-8000-000000000008",
        "source_id": "S1",
        "caption": "东校区窗口示意图（示例）",
        "thumbnail_url": "/api/v1/chat/00000000-0000-4000-8000-000000000003/images/00000000-0000-4000-8000-000000000008/thumbnail",
        "full_url": "/api/v1/chat/00000000-0000-4000-8000-000000000003/images/00000000-0000-4000-8000-000000000008/full"
      }
    ],
    "attachments": [
      {
        "attachment_ref_id": "00000000-0000-4000-8000-000000000025",
        "source_id": "S1",
        "filename": "校园卡补办申请表（示例）.pdf",
        "download_url": "/api/v1/chat/00000000-0000-4000-8000-000000000003/attachments/00000000-0000-4000-8000-000000000025"
      }
    ],
    "options": [],
    "warnings": []
  },
  "clarify": {
    "request_id": "00000000-0000-4000-8000-000000000001",
    "conversation_id": "00000000-0000-4000-8000-000000000003",
    "message_id": "00000000-0000-4000-8000-000000000002",
    "answered_at": "2026-12-13T10:00:00+08:00",
    "status": "clarify",
    "blocks": [
      {
        "text": "你在哪个校区？",
        "source_ids": [],
        "image_ref_ids": []
      }
    ],
    "sources": [],
    "images": [],
    "options": [
      "东校区",
      "西校区"
    ],
    "warnings": [
      "scope_ambiguous"
    ]
  },
  "conflict": {
    "request_id": "00000000-0000-4000-8000-000000000017",
    "conversation_id": "00000000-0000-4000-8000-000000000003",
    "message_id": "00000000-0000-4000-8000-000000000018",
    "answered_at": "2026-12-13T10:00:08+08:00",
    "status": "conflict",
    "blocks": [
      {
        "text": "东校区学生服务中心一楼 3 号窗口。",
        "source_ids": [
          "S1"
        ],
        "image_ref_ids": [
          "00000000-0000-4000-8000-000000000008"
        ]
      },
      {
        "text": "东校区学生服务中心一楼 7 号窗口。",
        "source_ids": [
          "S2"
        ],
        "image_ref_ids": []
      },
      {
        "text": "两份资料的窗口号不同，请向校园卡中心核实。",
        "source_ids": [],
        "image_ref_ids": []
      }
    ],
    "sources": [
      {
        "id": "S1",
        "document_id": "00000000-0000-4000-8000-000000000005",
        "version_id": "00000000-0000-4000-8000-000000000006",
        "chunk_id": "00000000-0000-4000-8000-000000000007",
        "title": "校园卡补办指南（示例）",
        "source_type": "website",
        "publisher": "示例大学",
        "department": "校园卡中心",
        "url": "https://example.org/card",
        "published_at": "2026-09-01",
        "collected_at": "2026-12-12T09:30:00+08:00",
        "deadline_at": null,
        "deadline_passed": false,
        "valid_until": null,
        "campus": "东校区",
        "section": "补办地点",
        "page": null,
        "evidence_type": "image_transcript",
        "excerpt": "东校区学生服务中心一楼 3 号窗口。"
      },
      {
        "id": "S2",
        "document_id": "00000000-0000-4000-8000-000000000014",
        "version_id": "00000000-0000-4000-8000-000000000015",
        "chunk_id": "00000000-0000-4000-8000-000000000016",
        "title": "另一个窗口通知（示例）",
        "source_type": "website",
        "publisher": "示例大学",
        "department": "校园卡中心",
        "url": "https://example.org/notice",
        "published_at": "2026-09-01",
        "collected_at": "2026-12-12T09:30:00+08:00",
        "deadline_at": null,
        "deadline_passed": false,
        "valid_until": null,
        "campus": "东校区",
        "section": "补办地点",
        "page": null,
        "evidence_type": "source_text",
        "excerpt": "东校区学生服务中心一楼 7 号窗口。"
      }
    ],
    "images": [
      {
        "image_ref_id": "00000000-0000-4000-8000-000000000008",
        "source_id": "S1",
        "caption": "东校区窗口示意图（示例）",
        "thumbnail_url": "/api/v1/chat/00000000-0000-4000-8000-000000000003/images/00000000-0000-4000-8000-000000000008/thumbnail",
        "full_url": "/api/v1/chat/00000000-0000-4000-8000-000000000003/images/00000000-0000-4000-8000-000000000008/full"
      }
    ],
    "options": [],
    "warnings": [
      "source_conflict"
    ]
  },
  "no_evidence": {
    "request_id": "00000000-0000-4000-8000-000000000010",
    "conversation_id": "00000000-0000-4000-8000-000000000003",
    "message_id": "00000000-0000-4000-8000-000000000011",
    "answered_at": "2026-12-13T10:00:00+08:00",
    "status": "no_evidence",
    "blocks": [
      {
        "text": "现有资料未写明周六开放时间，请向校园卡中心核实。",
        "source_ids": [],
        "image_ref_ids": []
      }
    ],
    "sources": [],
    "images": [],
    "options": [],
    "warnings": []
  },
  "evidence_only": {
    "request_id": "00000000-0000-4000-8000-000000000012",
    "conversation_id": "00000000-0000-4000-8000-000000000003",
    "message_id": "00000000-0000-4000-8000-000000000013",
    "answered_at": "2026-12-13T10:00:08+08:00",
    "status": "evidence_only",
    "blocks": [
      {
        "text": "东校区学生服务中心一楼 3 号窗口。",
        "source_ids": [
          "S1"
        ],
        "image_ref_ids": [
          "00000000-0000-4000-8000-000000000008"
        ]
      }
    ],
    "sources": [
      {
        "id": "S1",
        "document_id": "00000000-0000-4000-8000-000000000005",
        "version_id": "00000000-0000-4000-8000-000000000006",
        "chunk_id": "00000000-0000-4000-8000-000000000007",
        "title": "校园卡补办指南（示例）",
        "source_type": "website",
        "publisher": "示例大学",
        "department": "校园卡中心",
        "url": "https://example.org/card",
        "published_at": "2026-09-01",
        "collected_at": "2026-12-12T09:30:00+08:00",
        "deadline_at": null,
        "deadline_passed": false,
        "valid_until": null,
        "campus": "东校区",
        "section": "补办地点",
        "page": null,
        "evidence_type": "image_transcript",
        "excerpt": "东校区学生服务中心一楼 3 号窗口。"
      }
    ],
    "images": [
      {
        "image_ref_id": "00000000-0000-4000-8000-000000000008",
        "source_id": "S1",
        "caption": "东校区窗口示意图（示例）",
        "thumbnail_url": "/api/v1/chat/00000000-0000-4000-8000-000000000003/images/00000000-0000-4000-8000-000000000008/thumbnail",
        "full_url": "/api/v1/chat/00000000-0000-4000-8000-000000000003/images/00000000-0000-4000-8000-000000000008/full"
      }
    ],
    "options": [],
    "warnings": [
      "model_unavailable",
      "no_query_vector"
    ]
  }
} satisfies Record<Api["ChatResponse"]["status"], Api["ChatResponse"]>;
export const unavailable = {
  "request_id": "00000000-0000-4000-8000-000000000001",
  "code": "kb_unavailable",
  "message": "知识库暂时不可用，请稍后重试。",
  "retryable": true,
  "fields": []
} satisfies Api["ApiError"];
export const manualDraft = {
  "source_type": "website",
  "publisher": "示例大学",
  "department": "校园卡中心",
  "url": "https://example.org/card",
  "reason": "录入演示资料",
  "draft": {
    "title": "校园卡补办指南（示例）",
    "body": "请携带学生证办理。",
    "document_type": "guide",
    "category_code": "04.01",
    "campus": "东校区",
    "audience": [
      "全体"
    ],
    "review_on": "2027-06-01",
    "chunks": [
      {
        "text": "请携带学生证办理。",
        "evidence_type": "source_text",
        "section": "材料"
      }
    ],
    "images": []
  }
} satisfies Api["NewDocument"];
export const queuedJob = {
  "job_id": "00000000-0000-4000-8000-000000000023",
  "document_id": "00000000-0000-4000-8000-000000000020",
  "version_id": "00000000-0000-4000-8000-000000000021",
  "batch_id": null,
  "kind": "embed",
  "state": "queued",
  "attempts": 0,
  "max_attempts": 3,
  "error_summary": null,
  "retryable": false,
  "updated_at": "2026-12-13T10:00:00+08:00"
} satisfies Api["Job"];
export const searchResult = {
  "request_id": "00000000-0000-4000-8000-000000000024",
  "status": "ok",
  "mode": "vector_only",
  "warnings": [],
  "results": [
    {
      "rank": 1,
      "document_id": "00000000-0000-4000-8000-000000000005",
      "version_id": "00000000-0000-4000-8000-000000000006",
      "chunk_id": "00000000-0000-4000-8000-000000000007",
      "title": "校园卡补办指南（示例）",
      "source_type": "website",
      "publisher": "示例大学",
      "department": "校园卡中心",
      "url": "https://example.org/card",
      "published_at": "2026-09-01",
      "collected_at": "2026-12-12T09:30:00+08:00",
      "deadline_at": null,
      "deadline_passed": false,
      "valid_until": null,
      "campus": "东校区",
      "section": "补办地点",
      "page": null,
      "evidence_type": "image_transcript",
      "text": "东校区学生服务中心一楼 3 号窗口。",
      "audience": [
        "全体"
      ],
      "term": null,
      "category": "校园卡",
      "document_type": "guide",
      "has_conflict": false,
      "building": "学生服务中心",
      "service_window": "3 号",
      "sources": [
        {
          "document_id": "00000000-0000-4000-8000-000000000005",
          "version_id": "00000000-0000-4000-8000-000000000006",
          "chunk_id": "00000000-0000-4000-8000-000000000007",
          "url": "https://example.org/card",
          "publisher": "示例大学"
        }
      ],
      "images": [
        {
          "image_ref_id": "00000000-0000-4000-8000-000000000008",
          "type": "map",
          "caption": "东校区窗口示意图（示例）",
          "position": "正文第 1 图",
          "page": null,
          "region": null,
          "step": null,
          "thumbnail_url": "/api/v1/admin/images/00000000-0000-4000-8000-000000000008/thumbnail",
          "full_url": "/api/v1/admin/images/00000000-0000-4000-8000-000000000008/full"
        }
      ]
    }
  ]
} satisfies Api["SearchResponse"];
