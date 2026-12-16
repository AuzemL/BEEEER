const TIME_ZONE = 'Europe/Paris';

/**
 * Prochaine dégustation.
 * Règle publiée : le premier vendredi du mois, de 18 h à 21 h, heure de Paris.
 * `overrideIso` sert si une date exceptionnelle remplace cette règle.
 * Une date d’exception déjà passée est ignorée.
 */
export const TASTING_OVERRIDE = null;

function parts(date) {
  const bag = {};
  for (const part of new Intl.DateTimeFormat('en-GB', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    weekday: 'short',
  }).formatToParts(date)) {
    if (part.type !== 'literal') bag[part.type] = part.value;
  }
  return {
    year: Number(bag.year),
    month: Number(bag.month),
    day: Number(bag.day),
    hour: Number(bag.hour),
    minute: Number(bag.minute),
    weekday: bag.weekday,
  };
}

function atParis(year, month, day, hour, minute) {
  let utc = Date.UTC(year, month - 1, day, hour - 1, minute);
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const got = parts(new Date(utc));
    const delta =
      Date.UTC(year, month - 1, day, hour, minute) -
      Date.UTC(got.year, got.month - 1, got.day, got.hour, got.minute);
    if (delta === 0) break;
    utc += delta;
  }
  return new Date(utc);
}

function firstFriday(year, month) {
  for (let day = 1; day <= 7; day += 1) {
    const got = parts(atParis(year, month, day, 12, 0));
    if (got.weekday === 'Fri' && got.day === day && got.month === month) return day;
  }
  throw new Error(`Aucun vendredi pour ${year}-${month}`);
}

export function nextFirstFriday(now = new Date()) {
  const here = parts(now);
  let year = here.year;
  let month = here.month;
  let day = firstFriday(year, month);
  let start = atParis(year, month, day, 18, 0);
  let end = atParis(year, month, day, 21, 0);
  if (now >= end) {
    month += 1;
    if (month === 13) {
      month = 1;
      year += 1;
    }
    day = firstFriday(year, month);
    start = atParis(year, month, day, 18, 0);
    end = atParis(year, month, day, 21, 0);
  }
  return { start, end };
}

export function resolveTasting(now = new Date(), overrideIso = TASTING_OVERRIDE) {
  if (overrideIso) {
    const start = new Date(overrideIso);
    if (!Number.isNaN(start.getTime())) {
      const end = new Date(start.getTime() + 3 * 60 * 60 * 1000);
      if (now < end) return { start, end, override: true };
    }
  }
  return { ...nextFirstFriday(now), override: false };
}

export function formatTasting(start) {
  const formatted = new Intl.DateTimeFormat('fr-FR', {
    timeZone: TIME_ZONE,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(start);
  const titled = formatted.charAt(0).toLocaleUpperCase('fr-FR') + formatted.slice(1);
  return `${titled}, de 18 h à 21 h`;
}

export function formatCountdown(now, start, end) {
  if (now >= start && now < end) return 'C’est en ce moment, jusqu’à 21 h.';
  const ms = start.getTime() - now.getTime();
  if (ms <= 0) return '';
  const days = Math.floor(ms / 86_400_000);
  const hours = Math.floor((ms % 86_400_000) / 3_600_000);
  if (days > 1) return `Dans ${days} jours.`;
  if (days === 1) return 'Dans 1 jour.';
  if (hours > 1) return `Dans ${hours} heures.`;
  if (hours === 1) return 'Dans 1 heure.';
  return 'C’est aujourd’hui.';
}
