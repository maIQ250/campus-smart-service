import { Info } from 'lucide-react';

interface PlatformNoticeProps {
  compact?: boolean;
}

export function PlatformNotice({ compact = false }: PlatformNoticeProps) {
  return (
    <div className={`platform-notice${compact ? ' platform-notice--compact' : ''}`}>
      <Info size={16} aria-hidden="true" />
      <span>
        <strong>学生团队创新实践项目 · 非学校官方平台</strong>
        {!compact && '，校务信息请以学校官方最新通知为准。'}
      </span>
    </div>
  );
}
