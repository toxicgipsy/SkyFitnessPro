import type { ApiWorkout } from '@/types/api';

export function getYouTubeId(video: string): string | undefined {
  try {
    const url = new URL(video);
    if (
      url.protocol !== 'https:' ||
      ![
        'youtube.com',
        'www.youtube.com',
        'youtu.be',
        'www.youtube-nocookie.com',
      ].includes(url.hostname)
    )
      return;
    const id =
      url.hostname === 'youtu.be'
        ? url.pathname.slice(1)
        : url.pathname.startsWith('/embed/')
          ? url.pathname.slice(7)
          : url.searchParams.get('v');
    if (id && /^[a-zA-Z0-9_-]{11}$/.test(id)) return id;
  } catch {
    return;
  }
}

export function getExerciseName(name: string): string {
  return name.replace(/\s*\(\s*\d+\s+повторени[йяе]\s*\)\s*$/i, '').trim();
}

export function exercisePercentage(completed: number, target: number): number {
  if (!Number.isFinite(completed) || !Number.isFinite(target) || target <= 0)
    return 0;
  return Math.round(Math.min(1, Math.max(0, completed / target)) * 100);
}

export function orderWorkouts(
  workouts: ApiWorkout[],
  orderedIds: string[],
): ApiWorkout[] {
  const byId = new Map(workouts.map((workout) => [workout._id, workout]));
  return orderedIds
    .map((id) => byId.get(id))
    .filter((workout): workout is ApiWorkout => Boolean(workout));
}
