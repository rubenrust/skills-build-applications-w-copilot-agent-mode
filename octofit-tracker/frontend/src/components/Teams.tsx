import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

function loadTeams() {
  return getJson<{ teams: Record<string, unknown>[] }>('/api/teams')
    .then(({ teams }) => teams);
}

export default function Teams() {
  return (
    <CapabilityCard
      title="Teams"
      description="Manage teams and members."
      loadItems={loadTeams}
      emptyText="No teams found."
      renderItem={(item) => (
        <span>{String(item.name ?? 'Unnamed team')}{item.mascot ? ` - ${String(item.mascot)}` : ''}</span>
      )}
    />
  );
}
