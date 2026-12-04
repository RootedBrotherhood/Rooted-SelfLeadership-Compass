# 🏛️ Rooted — Architektur & Datenfluss

> **Technische Referenz für Multi-Device Synchronisation, Offline-First Philosophie, Zero-OAuth Kalender & KI-Integration.**

---

## 1. Übersicht & Leitprinzipien

Rooted ist bewusst als **Local-First Single Page Application (SPA)** konzipiert. Die Leitprinzipien:

1. **Wo der Stand liegt:** Ohne Anmeldung bleibt der App-Stand im Browser (`localStorage`). Nach der Anmeldung mit Google oder E-Mail wird dieser Stand auf einen Supabase-Server in der EU (Region Frankfurt, `eu-central-1`) synchronisiert, damit er auf anderen Geräten da ist. Gespeichert werden Gewohnheiten, Ziele, Check-ins, Reflexionen, Zusagen, Vision und Identität, der Reset und Notizen. Persönliche API-Schlüssel (für KI, Whisper oder TTS) bleiben ausschließlich lokal auf dem jeweiligen Gerät und werden vor dem Cloud-Sync herausgefiltert. Die App enthält kein Analyse- oder Werbe-Tracking. Der Transport läuft über HTTPS.
2. **Offline:** Der gespeicherte Stand (Minimal-Modus, Aufgaben, Tagesfokus, Reflexion, JSON-Backup) bleibt ohne Internet nutzbar. Hörbuch-Dateien und die Synchronisation brauchen eine Verbindung.
3. **Multi-Device nach der Anmeldung (Supabase):** Mit einem Konto wird der Stand nach Supabase PostgreSQL übertragen (`public.rooted_sync`). Das SQL-Skript (`supabase/schema.sql`) erzwingt Row-Level Security (`auth.uid() = user_id`) und bietet eine RPC-Funktion (`public.delete_own_user`), mit der Nutzer in den Einstellungen sowohl ihre Cloud-Daten als auch ihr Konto selbstständig löschen können.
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

### 4.1 Tages-KI-Impuls & KI Sparringspartner (`ai.ts` & `AiChatDrawer.tsx`)
- **Modelle:** Unterstützt OpenRouter (z. B. `google/gemini-2.0-flash-001`, `anthropic/claude-3.5-sonnet`) sowie direkte OpenAI-Endpoints (`gpt-4o-mini`). Ohne hinterlegten API-Key nutzt Rooted eine rein lokale, deterministische Impuls-Synthese auf dem Gerät.
- **Datenminimierung beim Tages-Impuls:** `fetchPersonalizedAiAdvice` in `src/utils/ai.ts` überträgt nach ausdrücklicher Einwilligung (`aiConsentGiven`) ausschließlich die **3 tagesaktuellen Angaben** (Energie-Level, aktueller Zustand `presentAndNeeded`, geplanter Kernschritt `keyStep`) sowie die gewählte Sprache (`de`/`en`/`lv`).
- **Ton & Haltung:** Ruhig, geerdet, würdevoll und niemals beschämend. Fokus auf den nächsten machbaren Schritt; jeder Impuls ist über „Warum dieser Impuls?“ erklärbar und per 1-Klick („Passt nicht“) verwerfbar.

### 4.2 Whisper Speech-to-Text (`whisper.ts`)
- Erlaubt das freihändige Diktieren von nächsten Schritten oder Reflexionen (Standard-Fallback ohne Key: Browser Web Speech API).
- Verwendet `MediaRecorder` im Browser (WebM/WAV) und sendet das Audio nach aktiver Einwilligung an den OpenAI Whisper oder Groq Whisper Endpoint.
- **Lokale Schlüssel-Isolierung:** KI-, Whisper-, OpenAI-TTS- und ElevenLabs-Schlüssel bleiben ausschließlich im lokalen Browser (`localStorage`) auf dem Gerät und werden **nicht** nach Supabase synchronisiert.
- Fertige Hörbuch-Kapitel werden als statische `.mp3`-Dateien aus dem öffentlichen Supabase-Storage (`Audiobook` Bucket) geladen. Das sind die Buchkapitel, nicht die Einträge der Nutzer.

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
    participant Cloud as Supabase Postgres (EU Frankfurt)
    participant AI as KI-Impuls / Coach (OpenRouter / OpenAI)

    User->>UI: Trägt Tagesfokus & nächste Aktion ein
    UI->>State: updateAction("Kapitel 3 Entwurf schreiben")
    State->>Local: persistState() [Sofort inkl. lokaler Keys]
    State-->>Cloud: debouncedSync(sanitizedState) [nach 2,5s Ruhe, ohne API-Keys]
    
    opt Erinnerung gewünscht
        User->>UI: Klickt "📅 In Google Kalender"
        UI->>Cal: window.open(intentUrl)
        Cal-->>User: Kalender-Event mit nativer Push-Notification gespeichert
    end

    opt Optionaler KI-Impuls (nach Consent)
        User->>UI: Klickt "Impuls anfordern"
        UI->>AI: sendMinimizedFields(energyLevel, presentAndNeeded, keyStep)
        AI-->>UI: Ruhige, geerdete 2-3 Sätze Reflexion (mit "Passt nicht"-Option)
    end
```

---

## 7. Weiterführende Compliance-, Ethik- & KI-Dokumentation

Für detaillierte Nachweise zu Datenschutz, EU AI Act, Vorurteilsfreiheit und Vereins-Governance siehe:

- 🗺️ **[`DATENFLUSS_UND_ANBIETERLISTE.md`](./DATENFLUSS_UND_ANBIETERLISTE.md)** — Vollständiges Verzeichnis aller Datenflüsse, externen Anbieter (Vercel, Supabase Frankfurt, OpenAI/OpenRouter, Groq/Whisper, ElevenLabs), AVV/DPF-Status und Prüfvermerk zum Ausschluss von Modelltraining (Issues #40 & #48).
- ⚖️ **[`KI_RISIKOKLASSEN_EU_AI_ACT.md`](./KI_RISIKOKLASSEN_EU_AI_ACT.md)** — Arbeitseinordnung der 3 optionalen KI-Funktionen (Tages-Impuls, Coach, Spracheingabe) in die Risikopyramide des EU AI Act (Issue #42).
- 🧪 **[`KI_BIAS_TESTKATALOG.md`](./KI_BIAS_TESTKATALOG.md)** — Synthetischer Testkatalog (9 fiktive Testfälle über 3 sensible Szenarien in `DE`, `EN`, `LV`) inkl. Prüf-Rubrik und Audit-Vorlage (Issue #43).
- 🌿 **[`ETHIK_LEITSAETZE.md`](./ETHIK_LEITSAETZE.md)** — Die 6 verbindlichen Ethik-Leitsätze von Rooted für Speicher-Transparenz, Zweckbindung, Erklärbarkeit, Souveränität und Würde (Issues #45 & #48).
- 🛡️ **[`KI_RICHTLINIE.md`](./KI_RICHTLINIE.md)** — Kompakte interne KI- & Bot-Richtlinie mit Positivliste, Negativliste (No-Gos) und Sandbox-Regeln (Issue #46).
