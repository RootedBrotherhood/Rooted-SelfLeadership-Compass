import { Language } from '../types';

// Date utilities for consistent local timezone handling without shifts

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

export function formatHumanDate(dateStr: string, language: Language = 'de'): string {
  const today = getLocalDateString();
  const yesterday = shiftDateString(today, -1);
  const tomorrow = shiftDateString(today, 1);

  const locale = language === 'de' ? 'de-DE' : language === 'lv' ? 'lv-LV' : 'en-US';
  const dateObj = parseLocalDate(dateStr);
  const weekday = dateObj.toLocaleDateString(locale, { weekday: 'long' });
  const dayAndMonth = dateObj.toLocaleDateString(locale, { day: 'numeric', month: 'long' });

  const todayLabel = language === 'de' ? 'Heute' : language === 'lv' ? 'Šodien' : 'Today';
  const yesterdayLabel = language === 'de' ? 'Gestern' : language === 'lv' ? 'Vakar' : 'Yesterday';
  const tomorrowLabel = language === 'de' ? 'Morgen' : language === 'lv' ? 'Rīt' : 'Tomorrow';

  if (dateStr === today) {
    return `${todayLabel} (${weekday}, ${dayAndMonth})`;
  } else if (dateStr === yesterday) {
    return `${yesterdayLabel} (${weekday}, ${dayAndMonth})`;
  } else if (dateStr === tomorrow) {
    return `${tomorrowLabel} (${weekday}, ${dayAndMonth})`;
  }

  return `${weekday}, ${dayAndMonth} ${dateObj.getFullYear()}`;
}

export function formatShortDate(dateStr: string, language: Language = 'de'): string {
  const locale = language === 'de' ? 'de-DE' : language === 'lv' ? 'lv-LV' : 'en-US';
  const dateObj = parseLocalDate(dateStr);
  return dateObj.toLocaleDateString(locale, { day: '2-digit', month: '2-digit' });
}
