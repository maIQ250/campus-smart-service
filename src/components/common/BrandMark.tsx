import { Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

interface BrandMarkProps {
  compact?: boolean;
}

export function BrandMark({ compact = false }: BrandMarkProps) {
  return (
    <Link className="brand-mark" to="/" aria-label="智汇校园首页">
      <span className="brand-mark__symbol" aria-hidden="true">
        <Sparkles size={19} strokeWidth={2.2} />
      </span>
      <span className="brand-mark__copy">
        <strong>智汇校园</strong>
        {!compact && <small>珠海科技学院校园智能服务平台</small>}
      </span>
    </Link>
  );
}
