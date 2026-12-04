# 🗺️ Datenfluss & Anbieterliste (Rooted)

> **Strukturierte Übersicht aller Datenflüsse, externen Anbieter, Server-Regionen und Auftragsverarbeitungs-Nachweise (AVV / DPF) gemäß GitHub Issues #40 & #48.**
>
> *Stand: 2026 | Geltungsbereich: Rooted Web-App / PWA (`rooted-self-leadership`)*

---

## 1. Grundprinzip: Local-First & Optionale Schnittstellen

Rooted folgt dem Prinzip **Local-First & Datensparsamkeit**:
1. **Ohne Konto & ohne KI-Schlüssel (Standardzustand):** Alle Eingaben (Check-ins, Identität, Werte, Gewohnheiten, Reflexionen, Reset-Notizen) verbleiben ausschließlich lokal im Browser des Endgeräts (`localStorage` unter dem Schlüssel `rooted_state_v1`). Es findet kein Analyse-, Werbe- oder Telemetrie-Tracking statt.
2. **Optionale Cloud-Synchronisation:** Erst nach aktiver Anmeldung (E-Mail Magic Link / Passwort oder Google Login) wird der App-Zustand zur geräteübergreifenden Nutzung mit **Supabase** (`eu-central-1`, Frankfurt am Main) synchronisiert.
3. **Optionale KI- & Audio-Dienste (Bring-Your-Own-Key):** KI-Impulse, der KI-Coach, die Whisper-Spracheingabe und externe Text-to-Speech-Stimmen (TTS) werden nur aktiv, wenn das Mitglied **einen eigenen API-Schlüssel** hinterlegt und der Datenübertragung ausdrücklich zugestimmt hat (`aiConsentGiven`). Die API-Schlüssel verbleiben standardmäßig lokal auf dem Gerät (`localStorage`) und werden niemals für Cloud-Synchronisation an Supabase übertragen.

---

## 2. Strukturierte Anbieter- und Datenfluss-Matrix

| Anbieter / Dienst | Zweck in Rooted | Übertragene Datenkategorien | Server-Region / Drittlandtransfer | AVV (DPA) & EU-US DPF Status | Modelltraining durch Anbieter (Issue #48) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Vercel Inc.** | Hosting & Auslieferung der statischen Single Page Application (SPA / PWA Assets) | Technische Verbindungsdaten (IP-Adresse, Browser-Header, Zeitstempel beim Abruf der App-Dateien). **Keine** Journal- oder Reflexionsinhalte. | Global Edge CDN (statische Auslieferung); Ursprung: USA / EU-Edge-Knoten | **EU-US DPF:** Vercel Inc. ist unter dem EU-US Data Privacy Framework zertifiziert.<br>**AVV:** Standard-DPA in den Vercel Terms enthalten (*vom Betreiber im Vercel-Account vertraglich zu hinterlegen/prüfen*). | Nein (reines Hosting statischer Frontend-Assets). |
| **Supabase Inc.** (AWS `eu-central-1`) | Optionale Authentifizierung, Multi-Device State-Sync (`public.rooted_sync`) & Auslieferung statischer Hörbuch-MP3s (`Audiobook` Bucket) | Bei Login: E-Mail-Adresse, `user_id` (UUID), Zeitstempel sowie das JSONB-Objekt `state` (Check-ins, Ziele, Reflexionen — **ohne** API-Keys). Beim Hörbuch: Abruf öffentlicher `.mp3`-Dateien. | **EU (`eu-central-1`, Frankfurt am Main, Deutschland)** für Datenbank & Storage. Supabase Inc. hat ihren Hauptsitz in den USA (Sub-Processor AWS Frankfurt). | **EU-US DPF / SCC:** Supabase nutzt EU-Standardvertragsklauseln (SCC) und hostet die Projektdatenbank physisch in Frankfurt (`eu-central-1`).<br>**AVV:** *Erforderlich im Supabase Organization Dashboard (vom Betreiber abzuschließen/abzulegen).* | Nein (reine Datenbank- & Dateispeicherung; kein KI-Training durch Supabase). |
| **OpenAI (API Platform)** | Optionaler Tages-KI-Impuls (`src/utils/ai.ts`) & optionaler KI-Coach (`AiChatDrawer.tsx`) bei eigenem `sk-...` Key | **Tages-Impuls (minimiert):** Nur Energie-Level, aktueller Zustand (`presentAndNeeded`), geplanter Kernschritt (`keyStep`) & gewählte Sprache.<br>**KI-Coach (nur bei Opt-in):** Vom Nutzer per Checkbox gewählter Kontext + Chat-Nachricht. | USA (Drittlandtransfer direkt vom Browser des Nutzers an `api.openai.com` mit eigenem API-Key). | **EU-US DPF & SCC:** OpenAI OpCo, LLC bietet für API-Kunden ein DPA inkl. EU-SCCs an (*Hinweis: Bei eigenem API-Key des Nutzers gilt dessen Vertragsverhältnis mit OpenAI*). | **Kein Training über API (Standard):** Laut OpenAI API Data Usage Policies werden Daten über die kostenpflichtige API standardmäßig **nicht** zum Modelltraining genutzt (Zero Data Retention / 30-Tage Abuse-Log, siehe Abschnitt 4). |
| **OpenRouter Inc.** | Optionaler KI-Router für Tages-Impuls & KI-Coach bei eigenem `sk-or-...` Key | Wie bei OpenAI (minimierte Check-in-Felder beim Tages-Impuls bzw. aktiv gewählter Kontext im Coach) + Header `HTTP-Referer` / `X-Title`. | USA / global (abhängig vom durch den Nutzer gewählten Zielmodell auf `openrouter.ai`). | **Drittlandtransfer (USA):** Direkter Browser-Aufruf durch den Nutzer mit eigenem API-Key.<br>**AVV / Modellwahl:** Abhängig von den in den OpenRouter-Kontoeinstellungen gewählten Provider-Filtern (*vom Key-Inhaber zu konfigurieren*). | **Abhängig von der Provider-Wahl in OpenRouter:** Nur bei aktivierter Einstellung *„Do not train on my data“* im OpenRouter-Konto bzw. Wahl von Zero-Retention-Endpunkten garantiert (siehe Abschnitt 4). |
| **Groq Inc. / OpenAI Whisper** | Optionale Sprache-zu-Text-Transkription (`src/utils/whisper.ts`) bei eigenem API-Key | Kurzzeitige Audio-Aufnahme (`audio.webm` Blob) des diktierten Textes sowie Sprachcode (`de`, `en`, `lv`). Fallback ohne Key ist die lokale Browser Web Speech API. | USA (`api.groq.com` bzw. `api.openai.com`), direkter Aufruf aus dem Browser. | **EU-US DPF / SCC:** Direkter Abruf über den persönlichen API-Schlüssel des Nutzers. | Bei API-Nutzung (OpenAI API / Groq Cloud Paid Tier) laut Anbieter-Richtlinien kein Training auf API-Payloads; im kostenlosen Groq-Tier müssen die Konto-Datenschutzeinstellungen geprüft werden (siehe Abschnitt 4). |
| **ElevenLabs Inc. / OpenAI TTS** | Optionale Text-zu-Sprache-Synthese im Buch-Reader (`BookReaderModal.tsx`) bei eigenem API-Key | Ausschließlich der vorzulesende **Buchkapitel-Text** aus dem Rooted-Manuskript (keine persönlichen Check-in- oder Reflexionsdaten des Nutzers). Fallback ohne Key: Browser `window.speechSynthesis`. | USA / EU (`api.elevenlabs.io` bzw. `api.openai.com`), direkter Aufruf aus dem Browser. | Direkter Abruf über den lokal im Browser (`localStorage`) gespeicherten API-Schlüssel des Nutzers. | Es werden ausschließlich statische Buchtexte übertragen, keinerlei personenbezogene Reflexionsdaten. |

---

## 3. Detaillierte Datenflüsse nach Funktionsbereich

### 3.1 Lokale Speicherung & Geräteschutz (`src/utils/storage.ts`)
- **Speicherort:** `window.localStorage` (`rooted_state_v1`).
- **API-Schlüssel-Trennung:** Persönliche API-Schlüssel (`aiSettings.apiKey`, `aiSettings.whisperApiKey` sowie TTS-Schlüssel `rooted_tts_openai_key` und `rooted_tts_elevenlabs_key`) werden **ausschließlich lokal** im Browser gespeichert. Vor jedem Upload zu Supabase entfernt eine Sanitisierungs-Schicht (`sanitizeStateForCloud` in `src/App.tsx`) sämtliche API-Schlüssel aus dem Cloud-Payload.
- **Löschung & Export:** Über die Einstellungen kann jederzeit ein vollständiges JSON-Backup exportiert oder der gesamte Stand (lokal und — sofern angemeldet — einschließlich der Zeile in `public.rooted_sync` sowie des Auth-Kontos via RPC `delete_own_user`) gelöscht werden.

### 3.2 Cloud-Synchronisation & Hörbuch (`Supabase eu-central-1`)
- **Datenbank-Standort:** AWS Region `eu-central-1` (Frankfurt am Main, Deutschland).
- **Zugriffsschutz:** PostgreSQL Row-Level Security (RLS) stellt sicher, dass jede Abfrage und jedes Update auf `public.rooted_sync` strikt an `auth.uid() = user_id` gebunden ist (`supabase/schema.sql`).
- **Hörbuch-Streaming:** Vorproduzierte Hörbuch-Kapitel werden über HTTPS aus dem öffentlichen Supabase Storage Bucket `Audiobook` geladen. Hierbei werden keine Nutzereingaben übertragen.

### 3.3 Optionale KI-Dienste & Datensparsamkeit (`src/utils/ai.ts`)
- **Einwilligungs-Schranke (Consent Gate):** Bevor erstmalig Daten an einen KI- oder Transkriptions-Endpunkt gesendet werden, muss das Mitglied nach klarer Information über Zweck, Datenfelder und Anbieter ausdrücklich zustimmen (`aiConsentGiven: true`). Ohne Key oder ohne Zustimmung arbeitet Rooted mit einer **rein lokalen, deterministischen Impuls-Synthese** direkt auf dem Gerät.
- **Strikte Datenminimierung beim Tages-Impuls:**
  Anstatt das gesamte Nutzerprofil oder vergangene Tagebücher zu senden, überträgt `fetchPersonalizedAiAdvice` ausschließlich die **3 für den heutigen Moment erforderlichen Angaben**:
  1. `energyLevel` (Energie-Level: Niedrig / Mittel / Hoch)
  2. `presentAndNeeded` (Was gerade präsent ist & gebraucht wird)
  3. `keyStep` (Der eine geplante Kernschritt für heute)
  *(Zusätzlich wird nur die gewählte Antwortsprache `de`/`en`/`lv` übergeben. Name, Identitätsprofil, Glaubenssätze und Historie werden beim Tages-Impuls **nicht** an externe KI-APIs übertragen.)*

---

## 4. Prüfvermerk zu Issue #48: Ausschluss von Modelltraining durch Drittanbieter

> [!IMPORTANT]
> **Technischer & organisatorischer Prüfvermerk (Issue #48 — Ethik-Leitsatz #2):**
> Rooted selbst betreibt **keine eigenen KI-Modelle**, führt **kein Fine-Tuning** durch und sammelt oder aggregiert **keine Mitglieder-Reflexionen**, um eigene oder fremde Modelle zu trainieren.

Damit auch bei Nutzung der optionalen Schnittstellen (OpenAI, OpenRouter, Groq) sichergestellt ist, dass eingegebene Reflexionen nicht in das Training fremder Basismodelle einfließen, gilt folgende Verifikations- und Konfigurationspflicht:

1. **Verifiziert im Programmcode von Rooted:**
   - Ohne hinterlegten API-Key und ohne aktives Opt-in (`aiConsentGiven`) findet **null Netzwerkverkehr** zu KI-Anbietern statt; der Fallback läuft zu 100 % offline im Browser.
   - Beim Tages-Impuls greift eine harte Payload-Minimierung auf maximal 3 Tagesfelder ohne Namen und ohne Historie.
2. **Vertragliche & Account-seitige Bedingungen der API-Anbieter (Prüfstatus):**
   - **OpenAI API (`api.openai.com`):** Gemäß den offiziellen *OpenAI Enterprise & API Privacy Commitments* werden Daten, die über die OpenAI API gesendet werden, **standardmäßig nicht zum Training oder zur Verbesserung von OpenAI-Modellen verwendet** (Opt-out by default für API-Traffic; temporäre Speicherung für max. 30 Tage ausschließlich zur Missbrauchserkennung, sofern kein Zero-Data-Retention-Vertrag besteht).
   - **OpenRouter (`openrouter.ai`):** Da OpenRouter Anfragen an verschiedene Unterauftragnehmer (z. B. Google, Anthropic, DeepSeek, Meta-Hoster) weiterleitet, hängt der Trainingsausschluss von den Account-Einstellungen des API-Key-Inhabers ab. **Pflichteinstellung:** Im OpenRouter-Konto unter *Settings → Privacy* muss die Option **„Do not allow providers to train on my prompts“ (Data Policy: Deny training / Zero Retention)** aktiv gesetzt sein.
   - **Groq Cloud (`api.groq.com`):** Im kostenpflichtigen Developer-/Pay-as-you-go-Tarif nutzt Groq API-Daten standardmäßig nicht zum Modelltraining; Nutzer eines kostenlosen API-Schlüssels müssen in den Groq-Account-Einstellungen (*Data Controls*) prüfen, dass das Teilen von Prompts für Trainingszwecke deaktiviert ist.

---

## 5. Checkliste für den produktiven Vereins-/Betreiber-Einsatz

Bevor ein zentraler Vereins- oder Betreiber-Account produktiv für Mitglieder bereitgestellt wird, sind folgende Nachweise im Vereinsordner abzulegen:

- [x] **Code-Prüfung:** Lokale Speicherung der API-Keys und Datenminimierung im KI-Aufruf technisch umgesetzt und getestet.
- [x] **Datenbank-Standort:** Supabase-Projekt in Region `eu-central-1` (Frankfurt am Main) mit aktivierter Row-Level Security (`supabase/schema.sql`).
- [ ] **Supabase AVV (DPA):** Auftragsverarbeitungsvertrag im Supabase Dashboard unter *Organization Settings → Legal / DPA* gegenzeichnen und als PDF archivieren.
- [ ] **Vercel AVV (DPA):** DPA-Bestätigung im Vercel-Account prüfen und archivieren.
- [ ] **API-Privacy-Settings (falls ein zentraler Key genutzt wird):** Screenshot/Nachweis der deaktivierten Trainings-Freigabe in den Account-Einstellungen des genutzten KI-Providers ablegen.

---

## 🔗 Weiterführende Dokumente

- [`ARCHITEKTUR_UND_DATENFLUSS.md`](./ARCHITEKTUR_UND_DATENFLUSS.md) — Technische Gesamtarchitektur & Offline-First-Design
- [`KI_RISIKOKLASSEN_EU_AI_ACT.md`](./KI_RISIKOKLASSEN_EU_AI_ACT.md) — Einordnung der KI-Funktionen nach EU AI Act (Issue #42)
- [`KI_BIAS_TESTKATALOG.md`](./KI_BIAS_TESTKATALOG.md) — Synthetischer Testkatalog für faire & würdevolle Impulse (Issue #43)
- [`ETHIK_LEITSAETZE.md`](./ETHIK_LEITSAETZE.md) — Die 6 verbindlichen Ethik-Leitsätze von Rooted (Issue #45)
- [`KI_RICHTLINIE.md`](./KI_RICHTLINIE.md) — Interne Richtlinie für den Einsatz von KI & Bots (Issue #46)
