export function formatTime(timeInSeconds: number): string {
  const mins = Math.floor(timeInSeconds / 60);
  const secs = Math.round((timeInSeconds % 60) * 10) / 10;
  return `${mins}:${secs}`;
}