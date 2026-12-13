// 由 openapi.yaml 生成，修改契约后执行 npm run generate。
export interface paths {
    "/api/v1/health": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 检查本机服务和降级状态 */
        get: operations["getHealth"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/session": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** 建立匿名学生会话 */
        post: operations["startSession"];
        /** 注销当前凭证并清除会话 */
        delete: operations["endSession"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/guides": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 按关键词和分类查询当前公开指南
         * @description 匹配标题、摘要、分类名、标签、材料、步骤和别名。标题命中优先，再按推荐顺序、发布时间倒序和 id 排序。
         */
        get: operations["listGuides"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/guides/{guide_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 查看稳定标识指向的当前有效指南 */
        get: operations["getGuide"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/feedback": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * 提交反馈并获取收件回执
         * @description 正文和联系方式先去首尾空白，空联系方式视为 null。网络重试复用原 UUID 和请求体。
         */
        post: operations["submitFeedback"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/chat": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * 提问或追问，一次返回完整结果
         * @description 首次 conversation_id 必传 null。相同消息网络重试复用原请求体。同一对话串行发送。
         */
        post: operations["sendMessage"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/chat/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** 停止本次生成 */
        post: operations["cancelMessage"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/chat/{conversation_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 重新核验并读取历史问答 */
        get: operations["getConversation"];
        put?: never;
        post?: never;
        /** 清除单个对话与图片授权 */
        delete: operations["deleteConversation"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/chat/{conversation_id}/images/{image_ref_id}/{size}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 按会话和有效引用取图 */
        get: operations["getChatImage"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/chat/{conversation_id}/attachments/{attachment_ref_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 按会话和当前有效引用下载附件 */
        get: operations["downloadAttachment"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/admin/session": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** 输入本机管理员口令换取独立令牌 */
        post: operations["startAdminSession"];
        /** 注销管理员凭证 */
        delete: operations["endAdminSession"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/admin/categories": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 读取分类树的扁平节点 */
        get: operations["listCategories"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/admin/documents": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 按最新版本筛选文档
         * @description 默认排除回收站。按最新修订创建时间降序，同时间按文档 UUID 升序。
         */
        get: operations["listDocuments"];
        put?: never;
        /** 从原文手工建稿 */
        post: operations["createDocument"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/admin/documents/{document_id}/versions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 按修订号从新到旧读取历史 */
        get: operations["listVersions"];
        put?: never;
        /** 提交完整修订稿 */
        post: operations["saveDraft"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/admin/documents/{document_id}/versions/{version_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 查看指定版本及图文快照 */
        get: operations["getVersion"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/admin/documents/{document_id}/publish": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** 审核指定草稿并排队生成向量，成功后发布 */
        post: operations["publishDocument"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/admin/documents/{document_id}/visibility": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** 下架、软删除或恢复至未上线状态 */
        post: operations["changeVisibility"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/admin/documents/{document_id}/rollback": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** 复制曾发布版本为新草稿 */
        post: operations["rollbackDocument"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/admin/assets": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * 上传一张审稿用图片
         * @description file 限 PNG、JPEG 或 WebP，最大 10 MiB。
         */
        post: operations["uploadImage"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/admin/assets/{asset_id}/{size}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 仅管理员可预览素材和历史图片 */
        get: operations["previewAsset"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/admin/imports": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** 导入公众号文章或一次性抓取官网栏目 */
        post: operations["startImport"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/admin/imports/{batch_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 查询批次进度，计数按抓取 URL 统计 */
        get: operations["getImport"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/admin/jobs": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 查看导入或发布任务 */
        get: operations["listJobs"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/admin/jobs/{job_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 查询单项任务 */
        get: operations["getJob"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/admin/jobs/{job_id}/retry": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** 重试仍有次数且目标有效的失败任务 */
        post: operations["retryJob"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/admin/search": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** 测试已发布知识库 */
        post: operations["testSearch"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/admin/images/{image_ref_id}/{size}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 取检索测试命中的有效图片 */
        get: operations["getResultImage"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        /** @enum {string} */
        GuideCategory: "academic" | "library" | "campus-life" | "activities" | "new-student";
        GuideSummary: {
            id: string;
            title: string;
            category: components["schemas"]["GuideCategory"];
            summary: string;
            location: string | null;
            office_hours: string | null;
            /** @enum {string} */
            status: "needs-review" | "verified";
        };
        GuidePage: {
            items: components["schemas"]["GuideSummary"][];
            total: number;
            limit: number;
            offset: number;
        };
        GuideSource: {
            title: string;
            url: string | null;
            /** Format: date */
            updated_at: string | null;
            section?: string | null;
            line_start?: number | null;
            line_end?: number | null;
        };
        GuideDetail: {
            id: string;
            title: string;
            category: components["schemas"]["GuideCategory"];
            summary: string;
            location: string | null;
            office_hours: string | null;
            /** @enum {string} */
            status: "needs-review" | "verified";
            /** @description 空数组表示资料未说明 */
            materials: string[];
            steps: string[];
            contact: string | null;
            source_name: string;
            source_url: string | null;
            /** Format: date */
            last_verified_at: string | null;
            source_references: components["schemas"]["GuideSource"][];
            tags: string[];
        };
        FeedbackRequest: {
            /** Format: uuid */
            submission_id: string;
            /** @enum {string} */
            type: "content-issue" | "feature-suggestion" | "experience";
            satisfaction: number;
            content: string;
            contact?: string | null;
            guide_id?: string | null;
        };
        FeedbackReceipt: {
            /** Format: uuid */
            id: string;
            /** Format: date-time */
            submitted_at: string;
        };
        ApiError: {
            /** Format: uuid */
            request_id: string;
            code: string;
            message: string;
            retryable: boolean;
            fields: {
                path: string;
                message: string;
            }[];
        };
        Health: {
            /** @enum {string} */
            status: "ok" | "degraded";
            /** @enum {string} */
            database: "ready";
            /** @enum {string} */
            chat_model: "configured" | "disabled" | "unavailable";
            /** @enum {string} */
            embedding: "configured" | "disabled" | "unavailable";
        };
        Session: {
            access_token: string;
            /** Format: date-time */
            expires_at: string;
            /** @enum {string} */
            role: "student" | "admin";
        };
        ChatRequest: {
            /** Format: uuid */
            conversation_id: string | null;
            /** Format: uuid */
            message_id: string;
            message: string;
        };
        AnswerBlock: {
            text: string;
            source_ids: string[];
            image_ref_ids: string[];
        };
        Source: {
            line_start?: number | null;
            line_end?: number | null;
            citations?: components["schemas"]["HandbookReference"][];
            id: string;
            /** Format: uuid */
            document_id: string;
            /** Format: uuid */
            version_id: string;
            /** Format: uuid */
            chunk_id: string;
            title: string;
            /** @enum {string} */
            source_type: "website" | "wechat" | "markdown";
            publisher: string;
            department: string;
            /** Format: uri */
            url: string | null;
            /** Format: date */
            published_at: string | null;
            /** Format: date-time */
            collected_at: string;
            /** Format: date-time */
            deadline_at: string | null;
            deadline_passed: boolean;
            /** Format: date-time */
            valid_until: string | null;
            campus: string;
            section: string;
            page: number | null;
            /** @enum {string} */
            evidence_type: "source_text" | "image_transcript";
            excerpt: string;
        };
        ChatImage: {
            /** Format: uuid */
            image_ref_id: string;
            source_id: string;
            caption: string;
            thumbnail_url: string;
            full_url: string;
        };
        ChatAttachment: {
            /** Format: uuid */
            attachment_ref_id: string;
            source_id: string;
            filename: string;
            download_url: string;
        };
        ChatResponse: {
            /** Format: uuid */
            request_id: string;
            /** Format: uuid */
            conversation_id: string;
            /** Format: uuid */
            message_id: string;
            /** Format: date-time */
            answered_at: string;
            /** @enum {string} */
            status: "answered" | "clarify" | "conflict" | "no_evidence" | "evidence_only";
            blocks: components["schemas"]["AnswerBlock"][];
            sources: components["schemas"]["Source"][];
            images: components["schemas"]["ChatImage"][];
            attachments?: components["schemas"]["ChatAttachment"][];
            options: string[];
            warnings: string[];
        };
        CancelRequest: {
            /** Format: uuid */
            message_id: string;
        };
        CancelResult: {
            /** @enum {string} */
            status: "cancelled" | "completed";
        };
        Conversation: {
            /** Format: uuid */
            conversation_id: string;
            turns: {
                /** Format: uuid */
                message_id: string;
                message: string;
                /** @description 引用失效时为 null，隐藏旧答案。 */
                answer: components["schemas"]["ChatResponse"] | (never | null);
            }[];
        };
        Category: {
            code: string;
            name: string;
            parent_code: string | null;
        };
        DocumentSummary: {
            /** Format: uuid */
            document_id: string;
            title: string;
            /** @enum {string} */
            source_type: "website" | "wechat" | "markdown";
            publisher: string;
            department: string;
            /** Format: uri */
            url: string | null;
            category_code: string | null;
            /** Format: uuid */
            latest_version_id: string;
            /** @enum {string} */
            latest_state: "draft" | "approved" | "published" | "archived" | "discarded";
            /** Format: uuid */
            current_version_id: string | null;
            /** @enum {string} */
            visibility: "online" | "offline" | "expired" | "deleted";
        };
        DocumentPage: {
            page: number;
            page_size: number;
            total: number;
            items: components["schemas"]["DocumentSummary"][];
        };
        Version: {
            /** Format: uuid */
            version_id: string;
            revision: number;
            /** @enum {string} */
            state: "draft" | "approved" | "published" | "archived" | "discarded";
            title: string;
            /** Format: date-time */
            created_at: string;
            created_by: string;
            /** Format: date-time */
            reviewed_at: string | null;
            reviewed_by: string | null;
            /** Format: date-time */
            released_at: string | null;
            reason: string;
            /** Format: uuid */
            restored_from: string | null;
        };
        DocumentHistory: {
            /** Format: uuid */
            document_id: string;
            /** Format: uuid */
            current_version_id: string | null;
            /** @enum {string} */
            visibility: "online" | "offline" | "expired" | "deleted";
            versions: components["schemas"]["Version"][];
        };
        ImageLink: {
            image_position: number;
            step?: number | null;
            /** @description [左, 上, 右, 下]。左 < 右，上 < 下。 */
            region?: number[] | null;
        };
        Chunk: {
            line_start?: number | null;
            line_end?: number | null;
            citations?: components["schemas"]["HandbookReference"][];
            text: string;
            /** @enum {string} */
            evidence_type: "source_text" | "image_transcript";
            section?: string;
            page?: number | null;
            enabled?: boolean;
            campus?: string | null;
            building?: string | null;
            service_window?: string | null;
            place_aliases?: string[];
            images?: components["schemas"]["ImageLink"][];
        };
        DraftImage: {
            /** @default false */
            allow_external: boolean;
            position: number;
            origin: string;
            /** Format: uuid */
            asset_id: string | null;
            /** @enum {string} */
            review_status: "approved" | "pending" | "missing" | "hidden";
            is_required?: boolean;
            /** @enum {string} */
            image_type?: "map" | "flowchart" | "screenshot" | "table" | "poster" | "other";
            page?: number | null;
            campus?: string | null;
            caption?: string;
            ocr_text?: string;
            transcript?: string;
            model_description?: string;
        };
        Draft: {
            title: string;
            body: string;
            /** @enum {string} */
            document_type: "guide" | "notice";
            category_code: string | null;
            campus: string | null;
            audience: string[];
            chunks: components["schemas"]["Chunk"][];
            images?: components["schemas"]["DraftImage"][];
            term?: string | null;
            /** Format: date */
            published_at?: string | null;
            /** Format: date-time */
            collected_at?: string | null;
            /** Format: date-time */
            valid_from?: string | null;
            /** Format: date-time */
            valid_until?: string | null;
            /** Format: date-time */
            deadline_at?: string | null;
            /** Format: date */
            review_on?: string | null;
            has_conflict?: boolean;
            /** Format: uuid */
            supersedes?: string | null;
        };
        NewDocument: {
            /** @enum {string} */
            source_type: "website" | "wechat";
            publisher: string;
            department: string;
            /** Format: uri */
            url: string;
            reason: string;
            draft: components["schemas"]["Draft"];
        };
        EditDocument: {
            /** Format: uuid */
            expected_version: string;
            reason: string;
            draft: components["schemas"]["Draft"];
        };
        Snapshot: {
            /** Format: uuid */
            document_id: string;
            /** Format: uuid */
            version_id: string;
            /** @enum {string} */
            state: "draft" | "approved" | "published" | "archived" | "discarded";
            /** @enum {string} */
            source_type: "website" | "wechat" | "markdown";
            publisher: string;
            department: string;
            /** Format: uri */
            url: string | null;
            draft: components["schemas"]["Draft"];
        };
        Revision: {
            /** Format: uuid */
            document_id: string;
            /** Format: uuid */
            version_id: string;
            duplicate: boolean;
        };
        Asset: {
            /** Format: uuid */
            asset_id: string;
            width: number;
            height: number;
            /** @enum {string} */
            mime: "image/png" | "image/jpeg" | "image/webp";
        };
        Job: {
            /** Format: uuid */
            job_id: string;
            /** Format: uuid */
            batch_id: string | null;
            /** Format: uuid */
            document_id: string | null;
            /** Format: uuid */
            version_id: string | null;
            /** @enum {string} */
            kind: "fetch" | "extract" | "ocr" | "caption" | "chunk" | "embed" | "review";
            /** @enum {string} */
            state: "queued" | "running" | "succeeded" | "duplicate" | "failed";
            attempts: number;
            max_attempts: number;
            error_summary: string | null;
            retryable: boolean;
            /** Format: date-time */
            updated_at: string;
        };
        JobPage: {
            page: number;
            page_size: number;
            total: number;
            items: components["schemas"]["Job"][];
        };
        WechatImport: {
            /** @enum {string} */
            source_type: "wechat";
            /** Format: uri */
            url: string;
        };
        WebsiteImport: {
            /** @enum {string} */
            source_type: "website";
            /** Format: uri */
            url: string;
            /** Format: date */
            from_date: string;
            /** Format: date */
            to_date: string;
            max_pages: number;
        };
        Batch: {
            /** Format: uuid */
            batch_id: string;
            /** @enum {string} */
            source_type: "website" | "wechat";
            /** @enum {string} */
            state: "running" | "succeeded" | "partial" | "failed";
            /** Format: date-time */
            started_at: string;
            /** Format: date-time */
            finished_at: string | null;
            total: number;
            succeeded: number;
            duplicates: number;
            failed: number;
        };
        SearchRequest: {
            query: string;
            /** @default 5 */
            top_k: number;
            filters?: {
                campus?: string;
                audience?: string;
                department?: string;
                /** @description 分类名称，包含该分类的子类 */
                category?: string;
                /** @enum {string} */
                document_type?: "guide" | "notice";
            };
            /** @default true */
            include_images: boolean;
        };
        ResultImage: {
            /** Format: uuid */
            image_ref_id: string;
            /** @enum {string} */
            type: "map" | "flowchart" | "screenshot" | "table" | "poster" | "other";
            caption: string;
            position: string;
            page: number | null;
            /** @description [左, 上, 右, 下]。左 < 右，上 < 下。 */
            region: number[] | null;
            step: number | null;
            thumbnail_url: string;
            full_url: string;
        };
        HandbookReference: {
            code: string;
            label: string;
            /** Format: uri */
            url: string;
        };
        SearchHit: {
            line_start?: number | null;
            line_end?: number | null;
            citations?: components["schemas"]["HandbookReference"][];
            rank: number;
            /** Format: uuid */
            document_id: string;
            /** Format: uuid */
            version_id: string;
            /** Format: uuid */
            chunk_id: string;
            title: string;
            /** @enum {string} */
            source_type: "website" | "wechat" | "markdown";
            publisher: string;
            department: string;
            /** Format: uri */
            url: string | null;
            /** Format: date */
            published_at: string | null;
            /** Format: date-time */
            collected_at: string;
            /** Format: date-time */
            deadline_at: string | null;
            deadline_passed: boolean;
            /** Format: date-time */
            valid_until: string | null;
            campus: string;
            section: string;
            page: number | null;
            /** @enum {string} */
            evidence_type: "source_text" | "image_transcript";
            text: string;
            audience: string[];
            term: string | null;
            category: string;
            /** @enum {string} */
            document_type: "guide" | "notice";
            has_conflict: boolean;
            building: string | null;
            service_window: string | null;
            sources: {
                /** Format: uuid */
                document_id: string;
                /** Format: uuid */
                version_id: string;
                /** Format: uuid */
                chunk_id: string;
                /** Format: uri */
                url: string | null;
                publisher: string;
            }[];
            images: components["schemas"]["ResultImage"][];
        };
        SearchResponse: {
            /** Format: uuid */
            request_id: string;
            /** @enum {string} */
            status: "ok" | "no_match";
            /** @enum {string} */
            mode: "vector_only" | "hybrid" | "keyword_only";
            warnings: string[];
            results: components["schemas"]["SearchHit"][];
        };
    };
    responses: {
        /** @description 请求格式或字段错误 */
        Error400: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["ApiError"];
            };
        };
        /** @description 凭证缺失、错误或过期 */
        Error401: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["ApiError"];
            };
        };
        /** @description 角色无权访问 */
        Error403: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["ApiError"];
            };
        };
        /** @description 资源不存在、已失效或不属于当前会话 */
        Error404: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["ApiError"];
            };
        };
        /** @description 状态冲突 */
        Error409: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["ApiError"];
            };
        };
        /** @description 上传过大 */
        Error413: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["ApiError"];
            };
        };
        /** @description 不支持的媒体类型 */
        Error415: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["ApiError"];
            };
        };
        /** @description 本地依赖不可用 */
        Error503: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["ApiError"];
            };
        };
    };
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    getHealth: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    /** @description 禁止缓存 */
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Health"];
                };
            };
            503: components["responses"]["Error503"];
        };
    };
    startSession: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    /** @description 禁止缓存 */
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Session"];
                };
            };
            503: components["responses"]["Error503"];
        };
    };
    endSession: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 成功，无响应体 */
            204: {
                headers: {
                    /** @description 禁止缓存 */
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content?: never;
            };
            401: components["responses"]["Error401"];
            403: components["responses"]["Error403"];
            503: components["responses"]["Error503"];
        };
    };
    listGuides: {
        parameters: {
            query?: {
                /** @description 去首尾空白后最多 100 字符，空字符串不筛选 */
                keyword?: string;
                category?: components["schemas"]["GuideCategory"];
                limit?: number;
                offset?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 超出末页时保留筛选后的总数 */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GuidePage"];
                };
            };
            400: components["responses"]["Error400"];
            401: components["responses"]["Error401"];
            403: components["responses"]["Error403"];
            503: components["responses"]["Error503"];
        };
    };
    getGuide: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                guide_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GuideDetail"];
                };
            };
            401: components["responses"]["Error401"];
            403: components["responses"]["Error403"];
            404: components["responses"]["Error404"];
            503: components["responses"]["Error503"];
        };
    };
    submitFeedback: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["FeedbackRequest"];
            };
        };
        responses: {
            /** @description 重试成功，返回原回执 */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FeedbackReceipt"];
                };
            };
            /** @description 首次收件 */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FeedbackReceipt"];
                };
            };
            400: components["responses"]["Error400"];
            401: components["responses"]["Error401"];
            403: components["responses"]["Error403"];
            /** @description 同一编号用于不同反馈 */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiError"];
                };
            };
            503: components["responses"]["Error503"];
        };
    };
    sendMessage: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ChatRequest"];
            };
        };
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    /** @description 禁止缓存 */
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ChatResponse"];
                };
            };
            400: components["responses"]["Error400"];
            401: components["responses"]["Error401"];
            403: components["responses"]["Error403"];
            404: components["responses"]["Error404"];
            409: components["responses"]["Error409"];
            503: components["responses"]["Error503"];
        };
    };
    cancelMessage: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CancelRequest"];
            };
        };
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    /** @description 禁止缓存 */
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CancelResult"];
                };
            };
            400: components["responses"]["Error400"];
            401: components["responses"]["Error401"];
            403: components["responses"]["Error403"];
            404: components["responses"]["Error404"];
            503: components["responses"]["Error503"];
        };
    };
    getConversation: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                conversation_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    /** @description 禁止缓存 */
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Conversation"];
                };
            };
            400: components["responses"]["Error400"];
            401: components["responses"]["Error401"];
            403: components["responses"]["Error403"];
            404: components["responses"]["Error404"];
            503: components["responses"]["Error503"];
        };
    };
    deleteConversation: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                conversation_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 成功，无响应体 */
            204: {
                headers: {
                    /** @description 禁止缓存 */
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["Error400"];
            401: components["responses"]["Error401"];
            403: components["responses"]["Error403"];
            404: components["responses"]["Error404"];
            503: components["responses"]["Error503"];
        };
    };
    getChatImage: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                conversation_id: string;
                image_ref_id: string;
                size: "thumbnail" | "full";
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    /** @description 禁止缓存 */
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "image/png": Blob;
                    "image/jpeg": Blob;
                    "image/webp": Blob;
                };
            };
            400: components["responses"]["Error400"];
            401: components["responses"]["Error401"];
            403: components["responses"]["Error403"];
            404: components["responses"]["Error404"];
            503: components["responses"]["Error503"];
        };
    };
    downloadAttachment: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                conversation_id: string;
                attachment_ref_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 附件原始字节 */
            200: {
                headers: {
                    "Cache-Control"?: "no-store";
                    "Content-Disposition"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/octet-stream": Blob;
                };
            };
            400: components["responses"]["Error400"];
            401: components["responses"]["Error401"];
            403: components["responses"]["Error403"];
            404: components["responses"]["Error404"];
            503: components["responses"]["Error503"];
        };
    };
    startAdminSession: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    passcode: string;
                };
            };
        };
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    /** @description 禁止缓存 */
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Session"];
                };
            };
            400: components["responses"]["Error400"];
            401: components["responses"]["Error401"];
            503: components["responses"]["Error503"];
        };
    };
    endAdminSession: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 成功，无响应体 */
            204: {
                headers: {
                    /** @description 禁止缓存 */
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content?: never;
            };
            401: components["responses"]["Error401"];
            403: components["responses"]["Error403"];
            503: components["responses"]["Error503"];
        };
    };
    listCategories: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    /** @description 禁止缓存 */
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Category"][];
                };
            };
            401: components["responses"]["Error401"];
            403: components["responses"]["Error403"];
            503: components["responses"]["Error503"];
        };
    };
    listDocuments: {
        parameters: {
            query?: {
                page?: number;
                page_size?: number;
                q?: string;
                category_code?: string;
                latest_state?: "draft" | "approved" | "published" | "archived" | "discarded";
                visibility?: "online" | "offline" | "expired" | "deleted";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    /** @description 禁止缓存 */
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DocumentPage"];
                };
            };
            400: components["responses"]["Error400"];
            401: components["responses"]["Error401"];
            403: components["responses"]["Error403"];
            503: components["responses"]["Error503"];
        };
    };
    createDocument: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NewDocument"];
            };
        };
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    /** @description 禁止缓存 */
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Revision"];
                };
            };
            400: components["responses"]["Error400"];
            401: components["responses"]["Error401"];
            403: components["responses"]["Error403"];
            409: components["responses"]["Error409"];
            503: components["responses"]["Error503"];
        };
    };
    listVersions: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                document_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    /** @description 禁止缓存 */
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DocumentHistory"];
                };
            };
            400: components["responses"]["Error400"];
            401: components["responses"]["Error401"];
            403: components["responses"]["Error403"];
            404: components["responses"]["Error404"];
            503: components["responses"]["Error503"];
        };
    };
    saveDraft: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                document_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EditDocument"];
            };
        };
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    /** @description 禁止缓存 */
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Revision"];
                };
            };
            400: components["responses"]["Error400"];
            401: components["responses"]["Error401"];
            403: components["responses"]["Error403"];
            404: components["responses"]["Error404"];
            409: components["responses"]["Error409"];
            503: components["responses"]["Error503"];
        };
    };
    getVersion: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                document_id: string;
                version_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    /** @description 禁止缓存 */
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Snapshot"];
                };
            };
            400: components["responses"]["Error400"];
            401: components["responses"]["Error401"];
            403: components["responses"]["Error403"];
            404: components["responses"]["Error404"];
            503: components["responses"]["Error503"];
        };
    };
    publishDocument: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                document_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** Format: uuid */
                    expected_version: string;
                    reason: string;
                };
            };
        };
        responses: {
            /** @description 已受理，须轮询 */
            202: {
                headers: {
                    /** @description 禁止缓存 */
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Job"];
                };
            };
            400: components["responses"]["Error400"];
            401: components["responses"]["Error401"];
            403: components["responses"]["Error403"];
            404: components["responses"]["Error404"];
            409: components["responses"]["Error409"];
            503: components["responses"]["Error503"];
        };
    };
    changeVisibility: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                document_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** Format: uuid */
                    expected_version: string;
                    reason: string;
                    /** Format: uuid */
                    expected_current_version_id: string | null;
                    /** @enum {string} */
                    action: "withdraw" | "delete" | "restore";
                };
            };
        };
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    /** @description 禁止缓存 */
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DocumentSummary"];
                };
            };
            400: components["responses"]["Error400"];
            401: components["responses"]["Error401"];
            403: components["responses"]["Error403"];
            404: components["responses"]["Error404"];
            409: components["responses"]["Error409"];
            503: components["responses"]["Error503"];
        };
    };
    rollbackDocument: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                document_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** Format: uuid */
                    expected_version: string;
                    reason: string;
                    /** Format: uuid */
                    from_version_id: string;
                };
            };
        };
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    /** @description 禁止缓存 */
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Revision"];
                };
            };
            400: components["responses"]["Error400"];
            401: components["responses"]["Error401"];
            403: components["responses"]["Error403"];
            404: components["responses"]["Error404"];
            409: components["responses"]["Error409"];
            503: components["responses"]["Error503"];
        };
    };
    uploadImage: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": {
                    /** Format: binary */
                    file: Blob;
                };
            };
        };
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    /** @description 禁止缓存 */
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Asset"];
                };
            };
            400: components["responses"]["Error400"];
            401: components["responses"]["Error401"];
            403: components["responses"]["Error403"];
            413: components["responses"]["Error413"];
            415: components["responses"]["Error415"];
            503: components["responses"]["Error503"];
        };
    };
    previewAsset: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                asset_id: string;
                size: "thumbnail" | "full";
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    /** @description 禁止缓存 */
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "image/png": Blob;
                    "image/jpeg": Blob;
                    "image/webp": Blob;
                };
            };
            400: components["responses"]["Error400"];
            401: components["responses"]["Error401"];
            403: components["responses"]["Error403"];
            404: components["responses"]["Error404"];
            503: components["responses"]["Error503"];
        };
    };
    startImport: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["WechatImport"] | components["schemas"]["WebsiteImport"];
            };
        };
        responses: {
            /** @description 已受理，须轮询 */
            202: {
                headers: {
                    /** @description 禁止缓存 */
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Batch"];
                };
            };
            400: components["responses"]["Error400"];
            401: components["responses"]["Error401"];
            403: components["responses"]["Error403"];
            409: components["responses"]["Error409"];
            503: components["responses"]["Error503"];
        };
    };
    getImport: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                batch_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    /** @description 禁止缓存 */
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Batch"];
                };
            };
            400: components["responses"]["Error400"];
            401: components["responses"]["Error401"];
            403: components["responses"]["Error403"];
            404: components["responses"]["Error404"];
            503: components["responses"]["Error503"];
        };
    };
    listJobs: {
        parameters: {
            query?: {
                page?: number;
                page_size?: number;
                batch_id?: string;
                version_id?: string;
                state?: "queued" | "running" | "succeeded" | "duplicate" | "failed";
                kind?: "fetch" | "extract" | "ocr" | "caption" | "chunk" | "embed" | "review";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    /** @description 禁止缓存 */
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["JobPage"];
                };
            };
            400: components["responses"]["Error400"];
            401: components["responses"]["Error401"];
            403: components["responses"]["Error403"];
            503: components["responses"]["Error503"];
        };
    };
    getJob: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                job_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    /** @description 禁止缓存 */
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Job"];
                };
            };
            400: components["responses"]["Error400"];
            401: components["responses"]["Error401"];
            403: components["responses"]["Error403"];
            404: components["responses"]["Error404"];
            503: components["responses"]["Error503"];
        };
    };
    retryJob: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                job_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 已受理，须轮询 */
            202: {
                headers: {
                    /** @description 禁止缓存 */
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Job"];
                };
            };
            400: components["responses"]["Error400"];
            401: components["responses"]["Error401"];
            403: components["responses"]["Error403"];
            404: components["responses"]["Error404"];
            409: components["responses"]["Error409"];
            503: components["responses"]["Error503"];
        };
    };
    testSearch: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SearchRequest"];
            };
        };
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    /** @description 禁止缓存 */
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SearchResponse"];
                };
            };
            400: components["responses"]["Error400"];
            401: components["responses"]["Error401"];
            403: components["responses"]["Error403"];
            503: components["responses"]["Error503"];
        };
    };
    getResultImage: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                image_ref_id: string;
                size: "thumbnail" | "full";
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 成功 */
            200: {
                headers: {
                    /** @description 禁止缓存 */
                    "Cache-Control"?: "no-store";
                    [name: string]: unknown;
                };
                content: {
                    "image/png": Blob;
                    "image/jpeg": Blob;
                    "image/webp": Blob;
                };
            };
            400: components["responses"]["Error400"];
            401: components["responses"]["Error401"];
            403: components["responses"]["Error403"];
            404: components["responses"]["Error404"];
            503: components["responses"]["Error503"];
        };
    };
}
