import { TimelineItem } from '../types';

/**
 * Erzeugt eine .ics Datei für einen Eintrag und löst den Download im Browser aus.
 * Dies ist ein einmaliger Dateiexport (RFC 5545) und keine Synchronisation.
 */
export function exportItemToIcs(item: TimelineItem): void {
  // Datum und Uhrzeit formatieren
  // Format im ICS: YYYYMMDDTHHMMSS
  const dateParts = item.date.replace(/-/g, '');
  
  let dtStart = '';
  let dtEnd = '';

  if (item.startTime) {
    const startClean = item.startTime.replace(':', '') + '00';
    dtStart = `${dateParts}T${startClean}`;

    if (item.endTime) {
      const endClean = item.endTime.replace(':', '') + '00';
      dtEnd = `${dateParts}T${endClean}`;
    } else {
      // Wenn keine Endzeit, Standard 1 Stunde später
      const [sh, sm] = item.startTime.split(':').map(Number);
      const endHour = (sh + 1) % 24;
      const endClean = String(endHour).padStart(2, '0') + String(sm).padStart(2, '0') + '00';
      dtEnd = `${dateParts}T${endClean}`;
    }
  } else {
    // Ganztägiges Ereignis
    dtStart = dateParts;
    // Nächster Tag als DTEND für ganztägige Events
    const [y, m, d] = item.date.split('-').map(Number);
    const nextDay = new Date(y, m - 1, d + 1);
    const ny = nextDay.getFullYear();
    const nm = String(nextDay.getMonth() + 1).padStart(2, '0');
    const nd = String(nextDay.getDate()).padStart(2, '0');
    dtEnd = `${ny}${nm}${nd}`;
  }

  const now = new Date();
  const dtStamp = now.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const uid = `rooted-${item.id}-${Date.now()}@rooted.local`;

  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Rooted App//Self-Leadership//DE',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${dtStamp}`,
    item.startTime ? `DTSTART:${dtStart}` : `DTSTART;VALUE=DATE:${dtStart}`,
    item.startTime ? `DTEND:${dtEnd}` : `DTEND;VALUE=DATE:${dtEnd}`,
    `SUMMARY:${escapeIcsText(item.title)}`,
    item.notes ? `DESCRIPTION:${escapeIcsText(item.notes)}` : 'DESCRIPTION:Aus Rooted exportiert (einmaliger Export)',
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const icsContent = icsLines.join('\r\n');
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  const safeFilename = item.title.toLowerCase().replace(/[^a-z0-9]/g, '-').slice(0, 20) || 'termin';
  link.download = `rooted-${safeFilename}-${item.date}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function escapeIcsText(str: string): string {
  return str
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}
