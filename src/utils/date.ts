// Datumsfunktionen für konsistente lokale Zeitzonenhandhabung ohne Verschiebungen

export function getLocalDateString(d = new Date()): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseLocalDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, (month || 1) - 1, day || 1);
}

export function shiftDateString(dateStr: string, daysDelta: number): string {
  const d = parseLocalDate(dateStr);
  d.setDate(d.getDate() + daysDelta);
  return getLocalDateString(d);
}

export function formatHumanDate(dateStr: string): string {
  const today = getLocalDateString();
  const yesterday = shiftDateString(today, -1);
  const tomorrow = shiftDateString(today, 1);

  const dateObj = parseLocalDate(dateStr);
  const weekday = dateObj.toLocaleDateString('de-DE', { weekday: 'long' });
  const dayAndMonth = dateObj.toLocaleDateString('de-DE', { day: 'numeric', month: 'long' });

  if (dateStr === today) {
    return `Heute (${weekday}, ${dayAndMonth})`;
  } else if (dateStr === yesterday) {
    return `Gestern (${weekday}, ${dayAndMonth})`;
  } else if (dateStr === tomorrow) {
    return `Morgen (${weekday}, ${dayAndMonth})`;
  }

  return `${weekday}, ${dayAndMonth} ${dateObj.getFullYear()}`;
}

export function formatShortDate(dateStr: string): string {
  const dateObj = parseLocalDate(dateStr);
  return dateObj.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' });
}
