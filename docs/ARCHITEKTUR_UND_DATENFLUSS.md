# 🏛️ Rooted — Architektur & Datenfluss

> **Technische Referenz für Multi-Device Synchronisation, Offline-First Philosophie, Zero-OAuth Kalender & KI-Integration.**

---

## 1. Übersicht & Leitprinzipien

Rooted ist bewusst als **Local-First Single Page Application (SPA)** konzipiert. Die Leitprinzipien:

1. **Wo der Stand liegt:** Ohne Anmeldung bleibt der App-Stand im Browser (`localStorage`). Nach der Anmeldung mit Google oder E-Mail wird dieser Stand auf einen Supabase-Server in der EU (Region Frankfurt) synchronisiert, damit er auf anderen Geräten da ist. Gespeichert werden Gewohnheiten, Ziele, Check-ins, Reflexionen, Zusagen, Vision und Identität, der Reset, Notizen und ein in den Einstellungen hinterlegter KI- oder Whisper-Schlüssel. Die App enthält kein Analyse- oder Werbe-Tracking. Die Zeilen werden in der App nicht zusätzlich verschlüsselt; der Transport läuft über HTTPS.
2. **Offline:** Der gespeicherte Stand (Minimal-Modus, Aufgaben, Tagesfokus, Reflexion, JSON-Backup) bleibt ohne Internet nutzbar. Hörbuch-Dateien und die Synchronisation brauchen eine Verbindung.
3. **Multi-Device nach der Anmeldung (Supabase):** Mit einem Konto wird der Stand nach Supabase PostgreSQL übertragen. Das mitgelieferte SQL-Skript sieht Row-Level Security vor. Eine Löschung der Server-Kopie oder des Kontos gibt es in der App nicht. JSON-Export und „Alles zurücksetzen“ betreffen die Kopie auf dem Gerät. Abmelden beendet die weitere Synchronisation.
4. **Zero-OAuth Kalender-Pushen:** Direkte mobile Push-Erinnerungen auf iPhone & Android ohne bürokratische Google Cloud OAuth-Verifizierung.

```
+------------------------------------------------------------------------+
|                          ROOTED FRONTEND (SPA)                         |
|                                                                        |
|  +--------------------+   +-------------------+   +-----------------+  |
|  | Minimalistic Mode  |   |   Full Dashboard  |   | AI Companion    |  |
|  | (Daily Cockpit)    |   | (Tree, Timeline)  |   | (Coach Drawer)  |  |
|  +--------------------+   +-------------------+   +-----------------+  |
|                               |                                        |
|                               v                                        |
|  +------------------------------------------------------------------+  |
|  |                 State Management (React Hooks)                   |  |
|  +------------------------------------------------------------------+  |
|                               |                                        |
|                               v                                        |
|  +------------------------------------------------------------------+  |
|  |                Storage Abstraction (storage.ts)                  |  |
|  +------------------------------------------------------------------+  |
|              |                                     |                   |
|              v                                     v                   |
|    +--------------------+               +--------------------+         |
|    |   localStorage     |               |   Supabase Client  |         |
|    |  (Offline-First)   |               |   (Auto-Debounce)  |         |
|    +--------------------+               +--------------------+         |
+--------------|-------------------------------------|-------------------+
               |                                     |
               |                                     v
       +---------------+                  +--------------------+
       |  JSON Export  |                  | Supabase Postgres  |
       |  & Backup     |                  | (Row Level Sec.)   |
       +---------------+                  +--------------------+
```

---

## 2. Speicher-Schichten (Local-First + Supabase)

### 2.1 Lokale Speicherung (`localStorage`)
- **Key:** `rooted_state_v1`
- **Inhalt:** Vollständiger Zustand inklusive Identitätsanker, Werte, aktive Prioritäten, Tageshistorie, Timeline-Items, Vision Board und Audio-Notizen.
- **Migration & Hydration:** Beim Start prüft `src/utils/storage.ts` die Version. Fehlende Felder werden mit sicheren Defaults aufgefüllt (z. B. Entkopplung von YouTube Record vs. Publish).
- **Export/Import:** Vollständiger JSON-Export per Klick. Import mit Schema-Prüfung und Bestätigungsmeldung.

### 2.2 Cloud-Synchronisation (`Supabase`)
Um den Stand zwischen MacBook, Desktop und Smartphone nahtlos synchron zu halten:
- **Tabelle:** `public.rooted_sync`
- **Schema:**
  ```sql
  create table if not exists public.rooted_sync (
    user_id uuid primary key references auth.users(id) on delete cascade,
    state jsonb not null,
    updated_at timestamptz not null default now()
  );

  alter table public.rooted_sync enable row level security;

  create policy "Users can manage their own rooted state"
    on public.rooted_sync
    for all
    using (auth.uid() = user_id)
    with check (auth.uid() = user_id);
  ```
- **Sync-Strategie (wie im Code):**
  1. **Nach der Anmeldung:** Liegt für das Konto schon ein Stand auf dem Server, ersetzt er den Stand auf dem Gerät. Sonst wird der Stand des Geräts hochgeladen. Es gibt keinen stillen Zeitvergleich, der den neueren Stand auswählt.
  2. **Danach:** Solange die Synchronisation an ist, wird der Stand etwa 2,5 Sekunden nach einer Änderung nach Supabase geschrieben (`rooted_sync`, Upsert).
  3. **Ohne Netz:** Der Stand auf dem Gerät bleibt. Ein fehlgeschlagener Upload wird nicht in eine Warteschlange gelegt; die nächste Änderung versucht es erneut, solange die Synchronisation an ist.

---

## 3. Zero-OAuth Kalender-Integration

Herkömmliche Google Calendar Synchronisationen erfordern eine Google Cloud Console App, OAuth 2.0 Verifizierung, Refresh Tokens und Datenschutzprüfungen. Für ein persönliches Tool erzeugt dies unnötige Reibung und Wartungsaufwand.

Rooted nutzt zwei elegante, barrierefreie Wege:

### 3.1 Google Calendar Web Intent (`googleCalendar.ts`)
- **Prinzip:** Generiert eine direkte Web-Intent URL:
  ```
  https://calendar.google.com/calendar/render?action=TEMPLATE&text={TITLE}&dates={START}/{END}&details={DETAILS}
  ```
- **Nutzen:** 
  - Klick auf "📅 In Google Kalender" öffnet sofort den Google Kalender des Nutzers (Desktop oder Google Kalender App auf iOS/Android).
  - Titel, Datum, Uhrzeit und Kontextnotiz sind vorausgefüllt.
  - Der Nutzer klickt einmal auf "Speichern" und hat die **nativen Push-Erinnerungen auf seiner Apple Watch / seinem Smartphone**.
  - **Zero Setup:** Keine API-Keys, keine OAuth-Hürden.

### 3.2 Offline `.ics` Export (RFC 5545)
- Für Apple Kalender, Outlook und andere Clients generiert `src/utils/ics.ts` standardkonforme `.ics` iCalendar-Dateien direkt im Browser per `Blob` Download.

---

## 4. KI-Coach & Audio-Transkription

### 4.1 KI Sparringspartner (`ai.ts`)
- **Modelle:** Unterstützt OpenRouter (z. B. `anthropic/claude-3.5-sonnet`, `deepseek/deepseek-chat`) sowie direkte OpenAI-Endpoints.
- **Kontext-Injektion:** Der KI-Coach erhält beim Öffnen den aktuellen Tageskontext:
  - Aktueller Identitätsanker & Kernwerte
  - Tagesfokus & nächste Aktion
  - Offene Prioritäten (Buch, YouTube, Männer, Zeit für mich)
  - Abendreflexion
- **Ton & Haltung:** Ruhig, geerdet, fordernd aber niemals beschämend. Fokus auf den nächsten realen Schritt.

### 4.2 Whisper Speech-to-Text (`whisper.ts`)
- Erlaubt das freihändige Diktieren von nächsten Schritten oder Reflexionen.
- Verwendet `MediaRecorder` im Browser (WebM/WAV) und sendet das Audio an den OpenAI Whisper oder Groq Whisper Endpoint.
- KI- und Whisper-Schlüssel liegen im App-Stand (`aiSettings`). Ohne Anmeldung bleiben sie in diesem Browser. Nach der Anmeldung wird der ganze Stand, einschließlich dieser Schlüssel, nach Supabase synchronisiert. Beim Nutzen gehen sie an den gewählten Anbieter (OpenRouter, OpenAI oder Groq).
- Schlüssel für OpenAI-TTS und ElevenLabs liegen in eigenen `localStorage`-Einträgen und gehören nicht zum synchronisierten Stand. Zum Vorlesen werden sie an den jeweiligen Anbieter gesendet.
- Fertige Hörbuch-Kapitel werden als Dateien aus dem Supabase-Storage geladen. Das sind die Kapitel, nicht die Einträge der Nutzer.

---

## 5. Deployment auf Vercel

Rooted ist für Single Page Application (SPA) Hosting auf Vercel optimiert:
- **`vercel.json`:**
  ```json
  {
    "rewrites": [
      { "source": "/(.*)", "destination": "/index.html" }
    ]
  }
  ```
- **PWA Service Worker:** `public/sw.js` und `public/manifest.json` ermöglichen das "Zum Home-Bildschirm hinzufügen" auf iPhone (Safari) und Android (Chrome) für eine native App-Erfahrung.

---

## 6. Datenfluss-Diagramm

```mermaid
sequenceDiagram
    autonumber
    actor User as Lasse
    participant UI as Minimalistic / Dashboard View
    participant State as React State Engine
    participant Local as localStorage
    participant Cal as Google Calendar Web Intent
    participant Cloud as Supabase Postgres
    participant AI as KI Coach (OpenRouter)

    User->>UI: Trägt Tagesfokus & nächste Aktion ein
    UI->>State: updateAction("Kapitel 3 Entwurf schreiben")
    State->>Local: persistState() [Sofort]
    State-->>Cloud: debouncedSync(state) [nach 2s Ruhe]
    
    opt Erinnerung gewünscht
        User->>UI: Klickt "📅 In Google Kalender"
        UI->>Cal: window.open(intentUrl)
        Cal-->>User: Kalender-Event mit nativer Push-Notification gespeichert
    end

    opt KI Sparring
        User->>UI: Öffnet KI Coach Drawer & fragt um Klarheit
        UI->>AI: sendPrompt(query, currentContext)
        AI-->>UI: Ruhige, geerdete Sparring-Antwort
    end
```
