import { Badge } from '../../components/ui';

const STATUS_TONES = {
  Active: 'success',
  Suspended: 'warning',
  Graduated: 'info',
};

export function StudentStatusBadge({ status }) {
  return <Badge tone={STATUS_TONES[status] ?? 'neutral'}>{status}</Badge>;
}
