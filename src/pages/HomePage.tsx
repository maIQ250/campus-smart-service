import {
  ArrowRight,
  BookOpenText,
  Bot,
  CheckCircle2,
  ChevronRight,
  Clock3,
  LifeBuoy,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GuideCard } from '../components/guide/GuideCard';
import { EmptyState } from '../components/common/EmptyState';
import { PlatformNotice } from '../components/common/PlatformNotice';
import { ServiceIcon } from '../components/common/ServiceIcon';
import { mockQuestions } from '../data/mockQuestions';
import { serviceCategories } from '../data/serviceCategories';
import {
  API_MODE,
  formatCampusError,
  getGuides,
} from '../services/campusService';
import type { CampusGuideSummary } from '../types';

export function HomePage() {
  const navigate = useNavigate();
  const [searchKeyword, setSearchKeyword] = useState('');
  const [featuredGuides, setFeaturedGuides] = useState<CampusGuideSummary[]>([]);
  const [isFeaturedLoading, setIsFeaturedLoading] = useState(true);
  const [featuredError, setFeaturedError] = useState('');
  const [retryNonce, setRetryNonce] = useState(0);
  const isDemo = API_MODE === 'mock';

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    setIsFeaturedLoading(true);
    setFeaturedError('');

    void getGuides({ limit: 3 }, controller.signal)
      .then((response) => {
        if (active) {
          setFeaturedGuides(response.data);
        }
      })
      .catch((error: unknown) => {
        const message = formatCampusError(error);
        if (active && message) {
          setFeaturedError(message);
        }
      })
      .finally(() => {
        if (active) {
          setIsFeaturedLoading(false);
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [retryNonce]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const keyword = searchKeyword.trim();
    navigate(keyword ? `/guides?q=${encodeURIComponent(keyword)}` : '/guides');
  }

  return (
    <div className="home-page">
      <div className="content-toolbar">
        <div className="content-toolbar__path">
          <span>校园服务工作台</span>
          <ChevronRight size={14} aria-hidden="true" />
          <strong>首页</strong>
        </div>
        <span className="environment-tag">
          <span aria-hidden="true" />
          {isDemo ? '前端演示环境' : '本机联调环境'}
        </span>
      </div>

      <PlatformNotice compact />

      <section className="hero">
        <div className="hero__copy">
          <span className="hero__label">
            <Sparkles size={15} aria-hidden="true" />
            珠海科技学院校园智能服务平台
          </span>
          <h1>
            校园办事，
            <br />
            <span>从一个问题开始。</span>
          </h1>
          <p>
            汇总办事指南、所需材料与办理流程。通过关键词问答快速定位信息，
            让查资料、找流程不再东拼西凑。
          </p>

          <form className="hero-search" onSubmit={handleSearch} role="search">
            <Search size={20} aria-hidden="true" />
            <label className="sr-only" htmlFor="home-search">
              搜索办事指南
            </label>
            <input
              id="home-search"
              value={searchKeyword}
              onChange={(event) => setSearchKeyword(event.target.value)}
              placeholder="搜索成绩、学籍、校园卡、图书馆……"
            />
            <button type="submit">搜索指南</button>
          </form>

          <div className="hero__links">
            <Link className="button button--primary" to="/chat">
              <Bot size={18} aria-hidden="true" />
              向 AI 助手提问
            </Link>
            <Link className="button button--ghost" to="/guides">
              浏览全部指南
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="hero-visual" aria-label="校园服务聚合示意">
          <div className="hero-visual__grid" aria-hidden="true" />
          <div className="hero-orbit hero-orbit--one" aria-hidden="true" />
          <div className="hero-orbit hero-orbit--two" aria-hidden="true" />

          <div className="hero-console">
            <div className="hero-console__header">
              <div>
                <span>服务导航</span>
                <strong>今天想办理什么？</strong>
              </div>
              <span className="hero-console__signal">
                {isDemo ? 'MOCK DATA' : 'LIVE DATA'}
              </span>
            </div>

            <div className="hero-console__query">
              <Bot size={19} aria-hidden="true" />
              <span>
                {featuredGuides[0]
                  ? `${featuredGuides[0].title}怎么办理？`
                  : mockQuestions[0].question}
              </span>
            </div>

            <div className="hero-console__answer">
              <span className="hero-console__answer-icon">
                <CheckCircle2 size={17} aria-hidden="true" />
              </span>
              <div>
                <strong>
                  {featuredGuides[0] ? '可查看推荐办事指南' : '输入问题开始查询'}
                </strong>
                <p>
                  {isDemo
                    ? '演示信息不代表学校正式规定。'
                    : '列表与问答连接当前本机校园知识库。'}
                </p>
              </div>
            </div>

            <div className="hero-console__categories">
              {serviceCategories.slice(0, 3).map((category) => (
                <Link key={category.id} to={`/guides?category=${category.id}`}>
                  <ServiceIcon icon={category.icon} size={17} />
                  <span>{category.name}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="floating-note floating-note--time">
            <Clock3 size={17} aria-hidden="true" />
            <div>
              <span>办理信息</span>
              <strong>以官方通知为准</strong>
            </div>
          </div>
          <div className="floating-note floating-note--source">
            <ShieldCheck size={17} aria-hidden="true" />
            <div>
              <span>资料来源</span>
              <strong>透明可追溯</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <span className="section-heading__kicker">常用服务</span>
            <h2>按校园场景快速进入</h2>
          </div>
          <Link className="text-link" to="/guides">
            查看全部
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <div className="service-grid">
          {serviceCategories.map((category, index) => (
            <Link
              className={`service-card service-card--${index + 1}`}
              key={category.id}
              to={`/guides?category=${category.id}`}
            >
              <span
                className="service-card__icon"
                style={{ color: category.accent }}
              >
                <ServiceIcon icon={category.icon} size={23} />
              </span>
              <div>
                <h3>{category.name}</h3>
                <p>{category.description}</p>
              </div>
              <ChevronRight
                className="service-card__arrow"
                size={18}
                aria-hidden="true"
              />
            </Link>
          ))}
        </div>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <span className="section-heading__kicker">办事指南</span>
            <h2>近期推荐事项</h2>
          </div>
          <Link className="text-link" to="/guides">
            浏览指南库
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        {isFeaturedLoading ? (
          <div className="guide-grid guide-grid--home">
            {[1, 2, 3].map((item) => (
              <div className="guide-skeleton" key={item} aria-hidden="true">
                <span />
                <span />
                <span />
                <span />
              </div>
            ))}
          </div>
        ) : featuredError ? (
          <EmptyState
            title="推荐指南加载失败"
            description={featuredError}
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
        ) : featuredGuides.length === 0 ? (
          <EmptyState
            title="暂无已发布指南"
            description="仍可搜索、进入分类或直接向助手提问。"
          />
        ) : (
          <div className="guide-grid guide-grid--home">
            {featuredGuides.map((guide) => (
              <GuideCard key={guide.id} guide={guide} />
            ))}
          </div>
        )}
      </section>

      <section className="home-bottom-grid">
        <div className="ai-entry">
          <span className="ai-entry__icon">
            <Bot size={25} strokeWidth={1.9} aria-hidden="true" />
          </span>
          <div className="ai-entry__copy">
            <span>智能校园问答</span>
            <h2>描述问题，快速定位办事信息</h2>
            <p>
              {isDemo
                ? '使用本地 Mock 演示问答交互。'
                : '连接配置的本机校园知识库，回答附带可核验来源。'}
            </p>
          </div>
          <Link className="button button--light" to="/chat">
            开始提问
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>

        <div className="source-panel">
          <div className="source-panel__header">
            <BookOpenText size={21} aria-hidden="true" />
            <h2>信息来源说明</h2>
          </div>
          <ul>
            <li>
              <CheckCircle2 size={16} aria-hidden="true" />
              {isDemo
                ? '当前指南为界面演示数据，尚未核验。'
                : '指南内容来自当前连接的本机校园知识库。'}
            </li>
            <li>
              <CheckCircle2 size={16} aria-hidden="true" />
              {isDemo
                ? '待补充学校官网、官方通知等可靠来源。'
                : '来源链接、发布时间和核实日期按后端数据展示。'}
            </li>
            <li>
              <CheckCircle2 size={16} aria-hidden="true" />
              每项指南均展示来源与最近核实时间。
            </li>
          </ul>
          <Link to="/feedback">
            发现问题？提交反馈
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="consultation-note">
        <span className="consultation-note__icon">
          <LifeBuoy size={21} aria-hidden="true" />
        </span>
        <div>
          <strong>需要人工咨询？</strong>
          <p>
            本平台不提供人工客服。如需人工帮助，请通过学校官方公布的部门渠道咨询。
          </p>
        </div>
      </section>
    </div>
  );
}
