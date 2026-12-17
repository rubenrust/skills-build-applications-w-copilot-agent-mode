import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

function loadWorkoutSuggestions() {
  const userEmail = encodeURIComponent('mona@example.com');
  return getJson<{ suggestions: Record<string, unknown>[] }>(`/api/workouts/suggestions/${userEmail}`)
    .then(({ suggestions }) => suggestions);
}

export default function Workouts() {
  return (
    <CapabilityCard
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      loadItems={loadWorkoutSuggestions}
      emptyText="No workout suggestions found."
      renderItem={(item) => (
        <span>{String(item.title ?? 'Workout')} - {String(item.reason ?? '')}</span>
      )}
    />
  );
}
