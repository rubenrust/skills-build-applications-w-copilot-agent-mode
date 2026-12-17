import { CapabilityCard } from './CapabilityCard.js';
export default function Teams() {
  return (
    <CapabilityCard
      title="Teams"
      description="Manage teams and members."
      path="/api/teams"
      dataKey="teams"
      emptyText="No teams found."
      renderItem={(item) => (
        <span>{String(item.name ?? 'Unnamed team')}{item.mascot ? ` - ${String(item.mascot)}` : ''}</span>
      )}
    />
  );
}
