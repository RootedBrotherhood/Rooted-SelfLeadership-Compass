import { TimelineItem } from '../types';

declare global {
  interface Window {
    google?: any;
    gapi?: any;
  }
}

const GIS_SCRIPT_ID = 'google-gis-script';

/**
 * Zentrale Google Cloud OAuth Client ID (vom App-Betreiber via VITE_GOOGLE_CLIENT_ID gesetzt)
 */
export const DEFAULT_GOOGLE_CLIENT_ID =
  ((import.meta as any).env?.VITE_GOOGLE_CLIENT_ID as string) || '';

export function getEffectiveGoogleClientId(customClientId?: string): string {
  return (customClientId || DEFAULT_GOOGLE_CLIENT_ID || '').trim();
}

/**
 * Lädt das offizielle Google Identity Services Skript dynamisch
 */
export function loadGoogleGisScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.getElementById(GIS_SCRIPT_ID) && window.google?.accounts?.oauth2) {
      resolve();
      return;
    }

    const script = document.createElement('script');
    script.id = GIS_SCRIPT_ID;
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Konnte Google Identity Services nicht laden.'));
    document.head.appendChild(script);
  });
}

/**
 * Startet den OAuth 2.0 Single-Sign-On Token Flow direkt im Browser
 */
export async function requestGoogleCalendarToken(clientId?: string): Promise<string> {
  const effectiveId = getEffectiveGoogleClientId(clientId);
  if (!effectiveId) {
    throw new Error('Keine Google OAuth Client-ID konfiguriert.');
  }
  await loadGoogleGisScript();

  return new Promise((resolve, reject) => {
    try {
      const client = window.google.accounts.oauth2.initTokenClient({
        client_id: effectiveId,
        scope: 'https://www.googleapis.com/auth/calendar.events.readonly',
        callback: (response: any) => {
          if (response.error) {
            reject(new Error(response.error_description || response.error));
          } else if (response.access_token) {
            resolve(response.access_token);
          } else {
            reject(new Error('Kein Access Token empfangen.'));
          }
        },
      });

      client.requestAccessToken();
    } catch (err) {
      reject(err);
    }
  });
}

/**
 * Lädt Google Kalender Events für einen bestimmten Tag (YYYY-MM-DD)
 */
export async function fetchGoogleCalendarEvents(
  accessToken: string,
  dateStr: string
): Promise<Partial<TimelineItem>[]> {
  const startOfDay = new Date(`${dateStr}T00:00:00`).toISOString();
  const endOfDay = new Date(`${dateStr}T23:59:59`).toISOString();

  const url = `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${encodeURIComponent(
    startOfDay
  )}&timeMax=${encodeURIComponent(endOfDay)}&singleEvents=true&orderBy=startTime`;

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Google Calendar API Fehler: ${response.statusText}`);
  }

  const data = await response.json();
  const items: Partial<TimelineItem>[] = [];

  if (Array.isArray(data.items)) {
    for (const ev of data.items) {
      // Start- und Endzeit extrahieren
      let startTime: string | undefined;
      let endTime: string | undefined;

      if (ev.start?.dateTime) {
        const d = new Date(ev.start.dateTime);
        startTime = d.toTimeString().slice(0, 5);
      }
      if (ev.end?.dateTime) {
        const d = new Date(ev.end.dateTime);
        endTime = d.toTimeString().slice(0, 5);
      }

      items.push({
        id: `gcal-${ev.id || Date.now()}`,
        title: ev.summary || 'Google Termin ohne Titel',
        type: 'appointment',
        date: dateStr,
        startTime,
        endTime,
        notes: ev.description || (ev.location ? `Ort: ${ev.location}` : undefined),
        isCompleted: false,
        createdAt: new Date().toISOString(),
      });
    }
  }

  return items;
}

/**
 * Parst eine importierte .ics-Kalenderdatei (Google, Apple, Outlook)
 * für den einfachen Offline-Import
 */
export function parseIcsCalendarFile(icsText: string): Partial<TimelineItem>[] {
  const items: Partial<TimelineItem>[] = [];
  const events = icsText.split('BEGIN:VEVENT');

  for (let i = 1; i < events.length; i++) {
    const block = events[i].split('END:VEVENT')[0];
    
    // Summary
    const summaryMatch = block.match(/SUMMARY.*?:(.*?)(\r?\n[A-Z]|$)/s);
    const summary = summaryMatch ? summaryMatch[1].trim().replace(/\\,/g, ',') : 'Termin';

    // Start-Datum/Zeit
    const dtStartMatch = block.match(/DTSTART.*?:([0-9TZ]+)/);
    if (!dtStartMatch) continue;

    const rawStart = dtStartMatch[1]; // z.B. 20261104T103000Z oder 20261104
    let dateStr = '';
    let startTime: string | undefined;

    if (rawStart.length >= 8) {
      dateStr = `${rawStart.slice(0, 4)}-${rawStart.slice(4, 6)}-${rawStart.slice(6, 8)}`;
    }
    if (rawStart.includes('T') && rawStart.length >= 13) {
      const timePart = rawStart.split('T')[1];
      startTime = `${timePart.slice(0, 2)}:${timePart.slice(2, 4)}`;
    }

    // End-Zeit
    const dtEndMatch = block.match(/DTEND.*?:([0-9TZ]+)/);
    let endTime: string | undefined;
    if (dtEndMatch && dtEndMatch[1].includes('T')) {
      const timePart = dtEndMatch[1].split('T')[1];
      endTime = `${timePart.slice(0, 2)}:${timePart.slice(2, 4)}`;
    }

    if (dateStr) {
      items.push({
        id: `ics-${Date.now()}-${i}`,
        title: summary,
        type: 'appointment',
        date: dateStr,
        startTime,
        endTime,
        isCompleted: false,
        createdAt: new Date().toISOString(),
      });
    }
  }

  return items;
}

/**
 * Erzeugt eine direkte Google Kalender Web-Intent URL.
 * Öffnet Google Calendar auf Desktop, Android oder iOS sofort mit vorausgefüllten Daten
 * und ermöglicht das Speichern mit 1 Klick inklusive nativer Push-Erinnerungen (ohne OAuth).
 */
export function getGoogleCalendarIntentUrl(item: {
  title: string;
  date: string;
  startTime?: string;
  endTime?: string;
  notes?: string;
}): string {
  const cleanDate = item.date.replace(/-/g, '');
  let datesParam: string;

  if (item.startTime) {
    const startClean = item.startTime.replace(':', '') + '00';
    let endClean: string;
    if (item.endTime) {
      endClean = item.endTime.replace(':', '') + '00';
    } else {
      const [sh, sm] = item.startTime.split(':').map(Number);
      const endHour = (sh + 1) % 24;
      endClean = String(endHour).padStart(2, '0') + String(sm).padStart(2, '0') + '00';
    }
    datesParam = `${cleanDate}T${startClean}/${cleanDate}T${endClean}`;
  } else {
    // Ganztägig: Enddatum exklusiv am Folgetag
    const [y, m, d] = item.date.split('-').map(Number);
    const nextDay = new Date(y, m - 1, d + 1);
    const ny = nextDay.getFullYear();
    const nm = String(nextDay.getMonth() + 1).padStart(2, '0');
    const nd = String(nextDay.getDate()).padStart(2, '0');
    datesParam = `${cleanDate}/${ny}${nm}${nd}`;
  }

  const detailsText = item.notes
    ? `${item.notes}\n\n(Aus Rooted Self-Leadership)`
    : 'Aus Rooted Self-Leadership Kompass';

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: item.title,
    dates: datesParam,
    details: detailsText,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

