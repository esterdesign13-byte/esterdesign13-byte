import { LOCALE, TEAM_LABEL, TIME_ZONE } from '../domain/constants';
import type { TeamId } from '../domain/types';

const MINUTES_IN_HOUR = 60;
const HOURS_IN_DAY = 24;
const MS_IN_MINUTE = 60_000;

const DATE_FORMAT = new Intl.DateTimeFormat(LOCALE, {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: TIME_ZONE,
});

export function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return 'data indisponível';
  }
  return `${DATE_FORMAT.format(date)} (Brasília)`;
}

export function formatDuration(startIso: string, endIso: string): string {
  const start = new Date(startIso).getTime();
  const end = new Date(endIso).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) {
    return 'menos de 1 hora';
  }

  const totalMinutes = Math.floor((end - start) / MS_IN_MINUTE);
  const days = Math.floor(totalMinutes / (MINUTES_IN_HOUR * HOURS_IN_DAY));
  const hours = Math.floor((totalMinutes % (MINUTES_IN_HOUR * HOURS_IN_DAY)) / MINUTES_IN_HOUR);
  const minutes = totalMinutes % MINUTES_IN_HOUR;

  const parts: string[] = [];
  if (days > 0) {
    parts.push(`${days} ${days === 1 ? 'dia' : 'dias'}`);
  }
  if (hours > 0) {
    parts.push(`${hours} ${hours === 1 ? 'hora' : 'horas'}`);
  }
  if (days === 0 && minutes > 0) {
    parts.push(`${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}`);
  }

  return parts.length === 0 ? 'menos de 1 minuto' : parts.join(' e ');
}

export function teamName(team: TeamId): string {
  return TEAM_LABEL[team];
}

export function plural(count: number, singular: string, pluralForm: string): string {
  return count === 1 ? singular : pluralForm;
}
