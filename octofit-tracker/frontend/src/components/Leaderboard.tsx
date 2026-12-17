import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

function loadLeaderboard() {
  return getJson<{ leaderboard: Record<string, unknown>[] }>('/api/leaderboard')
    .then(({ leaderboard }) => leaderboard);
}

export default function Leaderboard() {
  return (
    <CapabilityCard
      title="Leaderboard"
      description="Compare team point totals."
      loadItems={loadLeaderboard}
      emptyText="No leaderboard scores found."
      renderItem={(item) => (
        <span>#{String(item.rank ?? '')} {String(item.teamName ?? 'Unknown team')} - {String(item.totalPoints ?? 0)} points</span>
      )}
    />
  );
}
