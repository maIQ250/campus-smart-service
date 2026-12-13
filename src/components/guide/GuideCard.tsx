import { ArrowUpRight, Clock3, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { guideCategoryLabels } from '../../data/serviceCategories';
import type { CampusGuideSummary } from '../../types';
import { StatusBadge } from '../common/StatusBadge';

interface GuideCardProps {
  guide: CampusGuideSummary;
  featured?: boolean;
}

export function GuideCard({ guide, featured = false }: GuideCardProps) {
  return (
    <article className={`guide-card${featured ? ' guide-card--featured' : ''}`}>
      <div className="guide-card__topline">
        <span className="guide-card__category">
          {guideCategoryLabels[guide.category]}
        </span>
        <StatusBadge status={guide.status} />
      </div>
      <div className="guide-card__content">
        <h3>
          <Link to={`/guides/${guide.id}`}>{guide.title}</Link>
        </h3>
        <p>{guide.summary}</p>
      </div>
      <dl className="guide-card__meta">
        <div>
          <dt>
            <MapPin size={15} aria-hidden="true" />
            办理地点
          </dt>
          <dd>{guide.location ?? '资料未说明'}</dd>
        </div>
        <div>
          <dt>
            <Clock3 size={15} aria-hidden="true" />
            办理时间
          </dt>
          <dd>{guide.officeHours ?? '资料未说明'}</dd>
        </div>
      </dl>
      <Link className="guide-card__link" to={`/guides/${guide.id}`}>
        查看办事指南
        <ArrowUpRight size={16} aria-hidden="true" />
      </Link>
    </article>
  );
}
