import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

function loadActivities() {
  return getJson<{ activities: Record<string, unknown>[] }>('/api/activities')
    .then(({ activities }) => activities);
}

export default function Activities() {
  return (
    <CapabilityCard
      title="Activities"
      description="Track student activity minutes and points."
      loadItems={loadActivities}
      emptyText="No activities found."
      renderItem={(item) => (
        <span>{String(item.type ?? 'Activity')} - {String(item.minutes ?? 0)} minutes - {String(item.points ?? 0)} points</span>
      )}
    />
  );
}
