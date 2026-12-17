import { CapabilityCard } from './CapabilityCard.js';
export default function Leaderboard() {
  return (
    <CapabilityCard
      title="Leaderboard"
      description="Compare team point totals."
      path="/api/leaderboard"
      dataKey="leaderboard"
      emptyText="No leaderboard scores found."
      renderItem={(item) => (
        <span>#{String(item.rank ?? '')} {String(item.teamName ?? 'Unknown team')} - {String(item.totalPoints ?? 0)} points</span>
      )}
    />
  );
}
