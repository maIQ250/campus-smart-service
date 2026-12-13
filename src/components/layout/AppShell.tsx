import {
  BookOpenText,
  ChevronRight,
  Home,
  Menu,
  MessageCircleMore,
  MessageSquareText,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  NavLink,
  Outlet,
  useLocation,
} from 'react-router-dom';
import { serviceCategories } from '../../data/serviceCategories';
import { BrandMark } from '../common/BrandMark';
import { ServiceIcon } from '../common/ServiceIcon';

const mainNavigation = [
  { to: '/', label: '首页', icon: Home, end: true },
  { to: '/chat', label: 'AI 智能问答', icon: MessageCircleMore },
  { to: '/guides', label: '办事指南', icon: BookOpenText },
  { to: '/feedback', label: '意见反馈', icon: MessageSquareText },
];

export function AppShell() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const activeCategory = new URLSearchParams(location.search).get('category');

  useEffect(() => {
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.pathname]);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        跳到主要内容
      </a>

      <aside className={`sidebar${mobileMenuOpen ? ' sidebar--open' : ''}`}>
        <div className="sidebar__header">
          <BrandMark />
          <button
            className="icon-button sidebar__close"
            type="button"
            aria-label="关闭导航"
            onClick={() => setMobileMenuOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar__nav" aria-label="主导航">
          <span className="sidebar__label">工作台</span>
          {mainNavigation.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              className={({ isActive }) =>
                `sidebar__nav-item${isActive ? ' is-active' : ''}`
              }
              end={end}
              to={to}
            >
              <Icon size={19} strokeWidth={1.9} aria-hidden="true" />
              <span>{label}</span>
              <ChevronRight
                className="sidebar__chevron"
                size={15}
                aria-hidden="true"
              />
            </NavLink>
          ))}
        </nav>

        <nav className="sidebar__categories" aria-label="校园服务分类">
          <span className="sidebar__label">校园服务</span>
          {serviceCategories.map((category) => (
            <NavLink
              key={category.id}
              className={`sidebar__category${
                activeCategory === category.id ? ' is-active' : ''
              }`}
              to={`/guides?category=${category.id}`}
            >
              <span
                className="sidebar__category-icon"
                style={{ color: category.accent }}
              >
                <ServiceIcon icon={category.icon} size={17} />
              </span>
              <span>{category.name}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar__footer">
          <div className="sidebar__team">
            <span className="sidebar__team-dot" aria-hidden="true" />
            <div>
              <strong>学生团队创新实践项目</strong>
              <span>非学校官方平台</span>
            </div>
          </div>
          <small>信息请以学校官方最新通知为准</small>
        </div>
      </aside>

      {mobileMenuOpen && (
        <button
          className="sidebar-backdrop"
          type="button"
          aria-label="关闭导航"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <div className="app-frame">
        <header className="mobile-header">
          <button
            className="icon-button"
            type="button"
            aria-label="打开导航"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen(true)}
          >
            <Menu size={22} />
          </button>
          <BrandMark compact />
          <NavLink className="mobile-header__chat" to="/chat" aria-label="打开 AI 问答">
            <MessageCircleMore size={21} />
          </NavLink>
        </header>

        <main id="main-content" className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
