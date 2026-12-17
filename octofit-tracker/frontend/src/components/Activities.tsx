import { CapabilityCard } from './CapabilityCard.js';
export default function Activities() {
  return (
    <CapabilityCard
      title="Activities"
      description="Track student activity minutes and points."
      path="/api/activities"
      dataKey="activities"
      emptyText="No activities found."
      renderItem={(item) => (
        <span>{String(item.type ?? 'Activity')} - {String(item.minutes ?? 0)} minutes - {String(item.points ?? 0)} points</span>
      )}
    />
  );
}
