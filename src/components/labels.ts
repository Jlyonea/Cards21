import type { PlayerStatus } from '../game/types';

export const STATUS_LABELS: Record<PlayerStatus, string> = {
  playing: 'Jogando',
  stood: 'Parou',
  busted: 'Eliminado',
};

export function formatNameList(names: readonly string[]): string {
  if (names.length <= 1) {
	return names.join('');
  }
  return `${names.slice(0, -1).join(', ')} e ${names[names.length - 1]}`;
}

export function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}
