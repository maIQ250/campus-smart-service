import {
  ArrowRight,
  BookOpenText,
  Filter,
  LoaderCircle,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { EmptyState } from '../components/common/EmptyState';
import { PageHeader } from '../components/common/PageHeader';
import { GuideCard } from '../components/guide/GuideCard';
import {
  guideCategoryLabels,
  serviceCategories,
} from '../data/serviceCategories';
import {
  API_MODE,
  formatCampusError,
  getGuides,
} from '../services/campusService';
import type { CampusGuideSummary, GuideCategory } from '../types';

const PAGE_SIZE = 20;

function isGuideCategory(value: string | null): value is GuideCategory {
  return (
    value === 'academic' ||
    value === 'library' ||
    value === 'campus-life' ||
    value === 'activities' ||
    value === 'new-student'
  );
}

export function GuideListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const keywordParam = searchParams.get('q') ?? '';
  const categoryParam = searchParams.get('category');
  const category = isGuideCategory(categoryParam) ? categoryParam : undefined;
  const [keyword, setKeyword] = useState(keywordParam);
  const [guides, setGuides] = useState<CampusGuideSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryNonce, setRetryNonce] = useState(0);
  const requestSequenceRef = useRef(0);

  useEffect(() => {
    setKeyword(keywordParam);
  }, [keywordParam]);

  useEffect(() => {
    setOffset(0);
    setError('');
  }, [keywordParam, category]);

  useEffect(() => {
    const sequence = requestSequenceRef.current + 1;
    requestSequenceRef.current = sequence;
    const controller = new AbortController();

    setIsLoading(true);
    setError('');
    if (offset === 0) {
      setGuides([]);
    }

    void getGuides(
      {
        keyword: keywordParam,
        category,
        limit: PAGE_SIZE,
        offset,
      },
      controller.signal,
    )
      .then((response) => {
        if (requestSequenceRef.current !== sequence) {
          return;
        }

        setTotal(response.total);
        setGuides((current) => {
          const next =
            offset === 0 ? response.data : [...current, ...response.data];
          return next.filter(
            (guide, index) =>
              next.findIndex((candidate) => candidate.id === guide.id) === index,
          );
        });
      })
      .catch((requestError: unknown) => {
        if (requestSequenceRef.current === sequence) {
          setError(formatCampusError(requestError));
        }
      })
      .finally(() => {
        if (requestSequenceRef.current === sequence) {
          setIsLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [category, keywordParam, offset, retryNonce]);

  function updateUrl(nextKeyword: string, nextCategory?: GuideCategory) {
    const params = new URLSearchParams();
    const normalized = nextKeyword.trim().slice(0, 100);

    if (normalized) {
      params.set('q', normalized);
    }
    if (nextCategory) {
      params.set('category', nextCategory);
    }

    setOffset(0);
    setSearchParams(params, { replace: true });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    updateUrl(keyword, category);
  }

  function handleCategoryChange(nextCategory?: GuideCategory) {
    updateUrl(keyword, nextCategory);
  }

  function clearFilters() {
    setKeyword('');
    setOffset(0);
    setSearchParams({}, { replace: true });
  }

  function loadMore() {
    if (isLoading) {
      return;
    }
    if (offset > 0 && error) {
      setRetryNonce((value) => value + 1);
      return;
    }
    setOffset(guides.length);
  }

  const hasFilters = keywordParam !== '' || category !== undefined;
  const hasMore = offset + guides.length < total;
  const isInitialLoading = isLoading && offset === 0;
  const isAppending = isLoading && offset > 0;

  return (
    <div className="guide-list-page">
      <PageHeader
        eyebrow="办事信息库"
        title="办事指南"
        description="按事项关键词或校园服务分类查找办事入口、所需材料与办理流程。"
        action={
          <Link className="button button--primary" to="/chat">
            不知道怎么办？问助手
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        }
      />

      <div className="guide-search-panel">
        <form className="guide-search" onSubmit={handleSubmit} role="search">
          <Search size={20} aria-hidden="true" />
          <label className="sr-only" htmlFor="guide-search-input">
            搜索办事指南
          </label>
          <input
            id="guide-search-input"
            value={keyword}
            maxLength={100}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="输入事项关键词，如：成绩、证明、校园卡"
          />
          {keyword && (
            <button
              className="guide-search__clear"
              type="button"
              aria-label="清空搜索关键词"
              onClick={() => {
                setKeyword('');
                updateUrl('', category);
              }}
            >
              <X size={16} />
            </button>
          )}
          <button className="guide-search__submit" type="submit">
            搜索
          </button>
        </form>

        <div className="filter-row">
          <span className="filter-row__label">
            <SlidersHorizontal size={16} aria-hidden="true" />
            服务分类
          </span>
          <div className="filter-chips">
            <button
              className={category === undefined ? 'is-active' : ''}
              type="button"
              onClick={() => handleCategoryChange(undefined)}
            >
              全部事项
            </button>
            {serviceCategories.map((item) => (
              <button
                className={category === item.id ? 'is-active' : ''}
                key={item.id}
                type="button"
                onClick={() => handleCategoryChange(item.id)}
              >
                {item.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="results-toolbar">
        <div>
          <span className="results-toolbar__icon">
            <BookOpenText size={18} aria-hidden="true" />
          </span>
          <span>
            {isInitialLoading
              ? '正在检索指南…'
              : `共找到 ${total} 项办事指南`}
          </span>
          {category && (
            <span className="results-toolbar__filter">
              <Filter size={13} aria-hidden="true" />
              {guideCategoryLabels[category]}
            </span>
          )}
          {keywordParam && (
            <span className="results-toolbar__filter">
              关键词：{keywordParam}
            </span>
          )}
        </div>
        {hasFilters && (
          <button className="text-button" type="button" onClick={clearFilters}>
            清除筛选
          </button>
        )}
      </div>

      {isInitialLoading ? (
        <div className="guide-grid" aria-label="正在加载办事指南">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div className="guide-skeleton" key={item}>
              <span />
              <span />
              <span />
              <span />
            </div>
          ))}
        </div>
      ) : error && guides.length === 0 ? (
        <EmptyState
          title="办事指南加载失败"
          description={error}
          action={
            <button
              className="button button--outline"
              type="button"
              onClick={() => setRetryNonce((value) => value + 1)}
            >
              重新加载
            </button>
          }
        />
      ) : guides.length > 0 ? (
        <>
          <div className="guide-grid">
            {guides.map((guide) => (
              <GuideCard key={guide.id} guide={guide} />
            ))}
          </div>

          {error && <div className="inline-load-error">{error}</div>}

          {hasMore && (
            <div className="load-more-row">
              <button
                className="button button--outline"
                type="button"
                disabled={isLoading}
                onClick={loadMore}
              >
                {isAppending ? (
                  <LoaderCircle className="spin" size={16} aria-hidden="true" />
                ) : null}
                {isAppending
                  ? '正在加载…'
                  : error
                    ? '重试加载更多'
                    : '加载更多'}
              </button>
            </div>
          )}
        </>
      ) : (
        <EmptyState
          title="没有找到匹配的办事指南"
          description={
            API_MODE === 'mock'
              ? '可以尝试缩短关键词、切换服务分类，或直接向演示助手描述问题。'
              : '可以尝试缩短关键词或切换服务分类，也可以直接向校园助手提问。'
          }
          action={
            <div className="empty-state__actions">
              {hasFilters && (
                <button
                  className="button button--outline"
                  type="button"
                  onClick={clearFilters}
                >
                  清除筛选条件
                </button>
              )}
              <Link className="button button--primary" to="/chat">
                向助手提问
              </Link>
            </div>
          }
        />
      )}
    </div>
  );
}
