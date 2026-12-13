import { BadgeCheck, CircleAlert } from 'lucide-react';
import type { GuideStatus } from '../../types';

interface StatusBadgeProps {
  status: GuideStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const isVerified = status === 'verified';

  return (
    <span
      className={`status-badge ${
        isVerified ? 'status-badge--verified' : 'status-badge--pending'
      }`}
    >
      {isVerified ? (
        <BadgeCheck size={14} aria-hidden="true" />
      ) : (
        <CircleAlert size={14} aria-hidden="true" />
      )}
      {isVerified ? '已核实' : '待核实'}
    </span>
  );
}
