import { staleState, timeAgo } from '../lib/utils';
import { Badge, StatusBadge } from './ui';

export function DeviceStatus({ device }) {
  if (!device.is_active) return <Badge>Inactive</Badge>;
  return <StatusBadge kind="device" value={device.status} />;
}

export function LastSeen({ device }) {
  const s = staleState(device);
  return (
    <span>
      {timeAgo(device.last_seen_at)}{' '}
      {s && <Badge tone={s === 'STALE' ? 'yellow' : 'gray'}>{s === 'STALE' ? 'Stale data' : 'No data yet'}</Badge>}
    </span>
  );
}
