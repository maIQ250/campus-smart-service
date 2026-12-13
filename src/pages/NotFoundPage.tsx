import { ArrowLeft, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="not-found">
      <span className="not-found__icon">
        <Compass size={36} strokeWidth={1.7} aria-hidden="true" />
      </span>
      <span className="not-found__code">404</span>
      <h1>没有找到这个页面</h1>
      <p>链接可能已经失效，或者地址输入有误。</p>
      <Link className="button button--primary" to="/">
        <ArrowLeft size={17} aria-hidden="true" />
        返回首页
      </Link>
    </div>
  );
}
