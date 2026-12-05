# ROOTED | System Architecture & Launch Playbook
**Version:** 1.0.0 (Production Release `7d1f456`)  
**Status:** Pre-Launch QA & Pilot Readiness  
**Target Audience:** Lead Architect, Core Developers, Product Owner (Lasse)  

---

## 1. Executive Summary & Entwicklungsübersicht

Die Rooted-Applikation wurde von einer anfänglich heterogenen Web-App zu einem fokussierten, maskulinen **Self-Leadership-Kompass** transformiert. Kern des Systems ist die Verbindung von mentaler Erdung (Spiegel & Kompass), disziplinierter Handlung (Routinen & 10-Tage-Reset) und Ausrichtung (Ziele & Brotherhood).

Das System hält den Stand auf dem Gerät und synchronisiert ihn nach der Anmeldung mit Supabase (EU, Frankfurt). Das mitgelieferte SQL-Skript sieht Row Level Security vor. Die Zeilen sind in der App nicht zusätzlich verschlüsselt. Die Server-Kopie kann in den Einstellungen gelöscht werden; die Kontolöschung benötigt die konfigurierte Supabase-Funktion `delete_own_user`.

```mermaid
flowchart TD
    User["Teilnehmer (Web / Mobile PWA)"] --> App["Rooted Core Engine (React + TypeScript)"]
    
    subgraph UI_UX ["UI & Experience Layer"]
        Compass["Kompass (Wurzeln / Identität)"]
        Heute["Heute & Minimalist View (Tagesfokus)"]
        Reset["10-Day Reset Engine (Einklappbar)"]
        Skilltree["Self-Leadership Tree (Visuelle Meisterschaft)"]
        Guidelines["Reset Guidelines Modal (3-Reiter Schutzraum)"]
    end

    subgraph State_Sync ["State & Persistence Layer"]
        LocalStore[("Local Storage (Device Copy)")]
        SupabaseSync["Supabase Client (RLS Enforced)"]
        CloudDB[("PostgreSQL (public.rooted_sync)")]
    end

    App --> UI_UX
    UI_UX --> State_Sync
    LocalStore <-->|Bi-direktionale Rehydrierung| SupabaseSync
    SupabaseSync <-->|Encrypted TLS / JWT| CloudDB
```

---

## 2. Vollständiges Feature- & System-Inventar

### 2.1. Reset-Architektur (Evergreen & Kohorte)
- **10-Tage-Struktur über 2 Wochen:** Mo–Fr aktive Curriculum-Tage. Samstag dient der bewussten Lockerung, Sonntag ist Tag der Wochenend-Reflexion und Vorbereitung.
- **Videos & Kursmaterial:** Alle Videos der 10 Tage befinden sich aktuell im **Skool Classroom** (unter `https://www.skool.com/rooted-brotherhood-9664/about`). Keine YouTube-Abhängigkeit in der Tagespraxis.
- **Einklappbarer Regelblock ([`ResetDayCard.tsx`](../src/components/ResetDayCard.tsx)):**
  - Standardmäßig im geschlossenen Zustand (`isRulesExpanded: false`), um die kognitive Belastung am Morgen auf null zu reduzieren.
  - Kompakte Statuszeile mit Shield-Icon, Level-Indikator (`Level 1: Kern` vs. `Level 2: Vertieft`), Regelanzahl und Schnellzugriff auf die Richtlinien.
  - Mit einem Klick erweiterbar ohne Datenverlust.
- **Richtlinien- & Schutzraum-Modal ([`ResetGuidelinesModal.tsx`](../src/components/ResetGuidelinesModal.tsx)):**
  - Dreisprachig (`de`, `en`, `lv`).
  - **Reiter 1 (Zeitmodell & Gruppe):** Mo–Fr Taktung, freiwillige Check-ins (Text, Audio, Video; keine Pflicht zu intimen Details), Sa/So Prinzip, Pilot-Hinweis (Kickoff Sonntag).
  - **Reiter 2 (Standards & Plan):** Lasses Kernstandards (Meditation, 3 Morgenseiten, Fastenfenster, Clean Shield) vs. Erlaubnis für individuellen Plan.
  - **Reiter 3 (Schutz & Gesundheit):** Kein eigenmächtiges Absetzen von Medikamenten, keine Heilsversprechen. Nichts geht von selbst an Skool. Anmeldung mit Google oder E-Mail-Link, danach Sync mit Supabase (EU, Frankfurt). Die Checkbox „Schick mir Updates per Mail“ ist standardmäßig aus, getrennt gespeichert und nie aus der Login-E-Mail abgeleitet. KI-Anbieter: OpenRouter, OpenAI, Groq; ohne Schlüssel bleibt der Impuls auf dem Gerät, die Spracheingabe kann die Web Speech API nutzen.
- **Kickoff & Migration ([`ResetKickoffModal.tsx`](../src/components/ResetKickoffModal.tsx) & [`resetKickoff.ts`](../src/utils/resetKickoff.ts)):**
  - Beim Start des Resets bleiben bestehende Gewohnheiten erhalten und werden nicht überschrieben.
  - Expliziter Bestätigungsschritt mit Sicherheits-Checkbox vor der Reset-Aktivierung.

### 2.2. Navigation, Game Design & Metaphern
- **Self-Leadership-Baum ([`TreeMetaphor.tsx`](../src/components/TreeMetaphor.tsx)):**
  - Visuelle Ausrichtung auf 4 organische Ebenen:
    1. *Wurzeln:* Identität, Werte, Schattenarbeit.
    2. *Stamm:* Täglicher Rhythmus, Habits, Standfestigkeit.
    3. *Äste:* Fertigkeiten, Führung, Disziplin.
    4. *Krone:* Vision, Ziele, Vermächtnis.
- **Ruhige Navigation:** Bereinigung inkonsistenter Reiter zugunsten maskuliner, klarer Ankerpunkte: *Kompass*, *Heute/Routinen*, *Ziele*.
- **Onboarding Flow ([`RootedOnboardingModal.tsx`](../src/components/RootedOnboardingModal.tsx)):**
  - Native englische Textierung als Standard für internationale Skool-Member.
  - Interaktive Präsentation der Baummetapher vor der Zieldefinition.

### 2.3. Datenhaltung, Authentifizierung & Schnittstellen
- **Anmeldung:** Google oder E-Mail-Link. Danach Sync mit Supabase (EU, Frankfurt). Die Checkbox „Schick mir Updates per Mail“ ist standardmäßig aus und wird nie aus der Login-E-Mail abgeleitet.
- **Supabase Cloud Sync:**
  - Synchronisation über `public.rooted_sync` via Upsert auf `id = 'user_' || auth.uid()`.
  - Row Level Security (RLS) begrenzt Lese- und Schreibzugriffe auf die eigene Konto-Zeile.
  - Anonyme Rollen erhalten keinen Tabellenzugriff; lokale API-Schlüssel werden vor dem Upload entfernt.
- **Automatisierte Auth-Prüfung:** Eigenes Prüfskript [`scripts/test-auth-flow.js`](../scripts/test-auth-flow.js) zur schnellen Verifikation von SignUp, SignIn und RLS.
- **Kalender-Integration:** Ausschließlich passive Google Intent-URLs (`calendar.google.com/calendar/render?action=TEMPLATE`). Keine Hintergrund-Schreibrechte, keine OAuth-Scope-Gefahr.
- **Community:** Feste Verlinkung zur Brotherhood Skool-Community (`https://www.skool.com/rooted-brotherhood-9664/about`).

---

## 3. Datenfluss & Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor User as Teilnehmer
    participant App as Frontend (React)
    participant Local as localStorage
    participant Supa as Supabase Auth & DB

    User->>App: Öffnet die App und meldet sich an
    App->>Local: Rehydriert State (Habits, ResetDay, Identity)
    Local-->>App: Lokale Daten geladen

    opt Anmeldung
        User->>App: Anmeldung mit Google oder E-Mail-Link
        App->>Supa: Authenticate
        Supa-->>App: Session JWT (auth.uid)
        App->>Supa: Fetch Remote Backup (rooted_sync)
        Supa-->>App: Remote State
        App->>Local: Merge State (Non-destructive)
    end

    User->>App: Startet Reset (Kickoff Modal)
    App->>App: Validiert bestehende Habits (Zähler)
    User->>App: Bestätigt Eigenverantwortung & Plan
    App->>Local: Speichert Reset-Habits (append-only)
    opt Wenn eingeloggt
        App->>Supa: Upsert state over HTTPS
    end
```

---

## 4. Pre-Launch QA & Test-Protokoll

Vor dem offiziellen Rollout an die ersten Teilnehmer der Brotherhood müssen folgende 4 Test-Blöcke (Smoke- & Edge-Case-Tests) auf der Live-URL durchgeführt werden:

### Test-Block 1: Anmeldung und Stand auf dem Server
- [ ] **Szenario 1.1: Erste Anmeldung**
  - App in Inkognito-Fenster aufrufen.
  - Mit E-Mail-Link oder Google anmelden.
  - 2 Habits auf der Heute-Seite abhaken.
  - Browser schließen und neu öffnen -> Prüfen, ob der Stand wiederhergestellt wird.
- [ ] **Szenario 1.2: JSON-Backup & Restore**
  - In die Einstellungen navigieren -> *Export Data* klicken.
  - Prüfen, ob die heruntergeladene JSON-Datei alle Werte, Habits und Check-ins enthält.
  - Lokalen Speicher leeren (Cache leeren) -> Seite ist leer -> *Import Data* ausführen -> Prüfen, ob alle Daten 1:1 wiederhergestellt sind.

### Test-Block 2: Reset Kickoff & Regelsicherheit
- [ ] **Szenario 2.1: Kickoff mit bestehenden Routinen**
  - Angemeldet 3 eigene Habits anlegen (z.B. "Lesen", "Sport", "Kaffee").
  - Auf der Heute-Seite auf *„Reset starten“* klicken.
  - Prüfen: Zeigt der Schritt an, dass die 3 bestehenden Gewohnheiten beim Start des Resets erhalten bleiben und nicht überschrieben werden?
  - Kickoff abschließen -> Prüfen: Sind die 3 alten Habits + die neuen Reset-Habits vorhanden? (Kein Überschreiben).
- [ ] **Szenario 2.2: Regelblock Einklappfunktion**
  - Auf der Heute-Seite prüfen: Ist der Regelblock initial geschlossen?
  - Auf *„Regeln anzeigen“* klicken -> Alle Bulletpoints, Level-Umschalter und Richtlinien-Link sichtbar?
  - Auf *„Weniger anzeigen“* klicken -> Schließt sich sauber und behält State?
- [ ] **Szenario 2.3: Richtlinien-Modal (Guidelines)**
  - Auf *„Richtlinien“* klicken (sowohl aus dem Banner als auch aus der Reset-Karte).
  - Alle 3 Reiter anklicken: Zeitmodell, Standards, Schutz & Gesundheit.
  - Sprachwechsler (`DE` / `EN` / `LV`) im Header betätigen -> Übersetzungen prüfen.

### Test-Block 3: Authentifizierung & Supabase Cloud-Sync (RLS)
- [ ] **Szenario 3.1: Test-User Registrierung & E-Mail-Bestätigung**
  - Im Header auf *„Anmelden / Sign In“* klicken.
  - Registrierung mit Test-Account durchführen.
  - **Architektur-Notiz:** Supabase Auth hat standardmäßig *Email Confirmations* aktiv. Neue Accounts erhalten eine Bestätigungs-E-Mail, bevor `session` aktiv wird. Die UI weist den Nutzer transparent darauf hin. Alternativ: In Supabase Auth Settings `Confirm email: OFF` schalten für sofortigen Passwort-Login ohne E-Mail-Wartezeit.
- [ ] **Szenario 3.2: RLS Isolation**
  - Mit Account A Daten anlegen.
  - Abmelden und mit Account B anmelden.
  - Sicherstellen, dass Account B **keine** Daten von Account A sieht.
- [ ] **Szenario 3.3: Automatisierter Test-Lauf**
  - Ausführen von `node scripts/test-auth-flow.js` zur schnellen Konsistenzprüfung.

### Test-Block 4: Mobile & PWA Experience (iOS Safari / Android Chrome) & iPhone-PWA-Walkthrough

#### iPhone & Handy: App auf den Home-Bildschirm legen (5 Schritte — Kopiervorlage für Tester)
1. Link in **Safari** öffnen (nicht im Instagram- oder WhatsApp-In-App-Browser lassen).
2. Unten auf **Teilen** tippen → **Zum Home-Bildschirm** → **Hinzufügen**.
3. App direkt über das neue **Rooted-Icon vom Home-Bildschirm** öffnen (Vollbild ohne Browserleiste).
4. Mit **Google oder E-Mail-Link anmelden**; die App-Sprache wird automatisch gewählt.
5. Das Onboarding abschließen und den **10-Tage-Reset bei Bedarf starten**.

#### Pre-Launch Mobile & PWA Checkliste
- [ ] **Szenario 4.0: Home-Bildschirm Installation & Icons (`apple-touch-icon.png`)**
  - Auf dem iPhone in Safari prüfen: Wird beim Tippen auf *Teilen → Zum Home-Bildschirm* das scharfe 180×180 `apple-touch-icon.png` in den Rooted-Farben angezeigt?
  - Öffnet die App vom Home-Bildschirm im `standalone`-Modus ohne Safari-Adressleiste?
  - Lässt sich in den Einstellungen unter *„iPhone & Handy: App auf den Home-Bildschirm legen (5 Schritte)“* der Walkthrough per Button (*„Walkthrough für Tester kopieren“*) in die Zwischenablage kopieren?
- [ ] **Szenario 4.1: Viewport & Safe Areas**
  - Auf einem iPhone (oder im Responsive Simulator mit iPhone-Preset) testen.
  - Modals öffnen: Bleibt der Schließen-Button außerhalb der Notch / Dynamic Island (`env(safe-area-inset-top)`) erreichbar?
  - Untere Navigation: Kollidiert die Bottom-Bar nicht mit dem iOS Home Indicator (`env(safe-area-inset-bottom)`)?
- [ ] **Szenario 4.2: Google Calendar Intent**
  - Im Kickoff-Modal auf *„Google Calendar“* klicken.
  - Prüfen: Öffnet sich ein neuer Tab mit dem vorbereiteten Event für die tägliche Stille? Kein Absturz, kein Authentifizierungsfehler.
- [ ] **Szenario 4.3: Skool-Link & Classroom**
  - Brotherhood-Link anklicken -> Führt zu `https://www.skool.com/rooted-brotherhood-9664/about` im neuen Tab.

---

## 5. Habit-Kategorien-Harmonisierung (Bereinigung)

Aus dem Feedback wurde klargestellt: **"Kreis" gehört nicht in die persönlichen App-Gewohnheiten**, da die Brotherhood und der Kreis auf Skool stattfinden. Die App ist der persönliche Rückzugs- und Orientierungsraum.

Empfohlenes 4-Säulen-Modell für den Launch:
1. **Erdung & Stille** (Meditation, Morgenseiten, Atemübungen)
2. **Körper & Energie** (Kälte, Fasten, Ernährung, Bewegung)
3. **Fokus & Taten** (Deep Work, Clean Shield, Prioritäten)
4. **Reflexion & Review** (Tagesrückblick, Selbstehrlichkeit, Journaling)
