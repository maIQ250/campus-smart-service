import {
  ArrowRight,
  BookOpenText,
  Filter,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { EmptyState } from '../components/common/EmptyState';
import { PageHeader } from '../components/common/PageHeader';
import { GuideCard } from '../components/guide/GuideCard';
import {
  guideCategoryLabels,
  serviceCategories,
} from '../data/serviceCategories';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { getGuides } from '../services/campusService';
import type { CampusGuide, GuideCategory } from '../types';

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
  const categoryParam = searchParams.get('category');
  const initialCategory = isGuideCategory(categoryParam)
    ? categoryParam
    : undefined;
  const [keyword, setKeyword] = useState(searchParams.get('q') ?? '');
  const [submittedKeyword, setSubmittedKeyword] = useState(
    searchParams.get('q') ?? '',
  );
  const [category, setCategory] = useState<GuideCategory | undefined>(
    initialCategory,
  );
  const [guides, setGuides] = useState<CampusGuide[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const debouncedKeyword = useDebouncedValue(keyword);

  useEffect(() => {
    const nextKeyword = searchParams.get('q') ?? '';
    const nextCategoryParam = searchParams.get('category');
    setKeyword(nextKeyword);
    setSubmittedKeyword(nextKeyword);
    setCategory(
      isGuideCategory(nextCategoryParam) ? nextCategoryParam : undefined,
    );
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    setIsLoading(true);

    void getGuides({ keyword: debouncedKeyword, category })
      .then((response) => {
        if (active) {
          setGuides(response.data);
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [category, debouncedKeyword]);

  function updateUrl(nextKeyword: string, nextCategory?: GuideCategory) {
    const params = new URLSearchParams();

    if (nextKeyword.trim()) {
      params.set('q', nextKeyword.trim());
    }
    if (nextCategory) {
      params.set('category', nextCategory);
    }

    setSearchParams(params, { replace: true });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmittedKeyword(keyword);
    updateUrl(keyword, category);
  }

  function handleCategoryChange(nextCategory?: GuideCategory) {
    setCategory(nextCategory);
    updateUrl(submittedKeyword, nextCategory);
  }

  function clearFilters() {
    setKeyword('');
    setSubmittedKeyword('');
    setCategory(undefined);
    setSearchParams({}, { replace: true });
  }

  const hasFilters = keyword.trim() !== '' || category !== undefined;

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
                setSubmittedKeyword('');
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
            {isLoading ? '正在检索指南…' : `找到 ${guides.length} 项办事指南`}
          </span>
          {category && (
            <span className="results-toolbar__filter">
              <Filter size={13} aria-hidden="true" />
              {guideCategoryLabels[category]}
            </span>
          )}
          {submittedKeyword && (
            <span className="results-toolbar__filter">
              关键词：{submittedKeyword}
            </span>
          )}
        </div>
        {hasFilters && (
          <button className="text-button" type="button" onClick={clearFilters}>
            清除筛选
          </button>
        )}
      </div>

      {isLoading ? (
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
      ) : guides.length > 0 ? (
        <div className="guide-grid">
          {guides.map((guide) => (
            <GuideCard key={guide.id} guide={guide} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="没有找到匹配的办事指南"
          description="可以尝试缩短关键词、切换服务分类，或直接向演示助手描述问题。"
          action={
            <div className="empty-state__actions">
              <button className="button button--outline" type="button" onClick={clearFilters}>
                清除筛选条件
              </button>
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
