# 🛡️ Interne KI- & Bot-Richtlinie (Rooted)

> **Kompakte, verbindliche Richtlinie (< 10 Minuten Lesezeit) für den Einsatz von KI-Systemen, Sprachdiensten und Entwicklungs-Assistenten rund um Rooted — gemäß GitHub Issue #46.**
>
> *Gültig für: Vereinsvorstand, Projektverantwortliche, Mitwirkende (Contributors) und eingesetzte Coding-Agents.*

---

## 1. Geltungsbereich (Scope)

Diese Richtlinie regelt drei Bereiche:
1. **KI-Funktionen innerhalb der Rooted-App:** Tages-KI-Impuls (`src/utils/ai.ts`), optionaler KI-Coach (`src/components/AiChatDrawer.tsx`), Spracheingabe (`src/utils/whisper.ts`) und Vorlesefunktion (TTS).
2. **Automatisierte Bots & Workflows im Repository:** GitHub Actions, Dependabot, Linting-/Build-Checks.
3. **KI-gestützte Softwareentwicklung (Coding Agents & LLMs):** Einsatz von KI-Assistenten für Code, Übersetzungen (`DE`/`EN`/`LV`), Dokumentation und Tests.

---

## 2. Positivliste: Freigegebene Werkzeuge & Zwecke

Folgende Einsätze sind unter Einhaltung der Sicherheitsregeln ausdrücklich freigegeben:

| Bereich | Freigegebene Werkzeuge / Schnittstellen | Erlaubter Zweck | Bedingung / Leitplanke |
| :--- | :--- | :--- | :--- |
| **In-App: Tages-Impuls & Coach** | Lokaler Offline-Generator (Standard) sowie optional OpenAI API (`api.openai.com`) und OpenRouter (`openrouter.ai`) | Kurze, erdende Reflexions-Entwürfe (2–3 Sätze) und Strukturierung machbarer Alltagsschritte | Nur mit eigenem API-Key des Nutzers, nach explizitem Opt-in (`aiConsentGiven`) und mit 1-Klick-Verwerfen („Passt nicht“). |
| **In-App: Audio & Sprache** | Browser Web Speech API (Standard) sowie optional Groq Whisper, OpenAI Whisper, OpenAI TTS, ElevenLabs | Diktieren eigener Notizen (Speech-to-Text) und Vorlesen statischer Buchkapitel (Text-to-Speech) | Mikrofon nur per aktivem Klick (Push-to-Talk) und nach Zustimmung; an TTS-Dienste dürfen nur statische Buchtexte gesendet werden. |
| **Entwicklung & Übersetzung** | KI-Coding-Assistenten (z. B. Claude, Gemini, GitHub Copilot, Cursor, Antigravity) | Schreiben und Prüfen von TypeScript/React-Code, Dokumentation sowie Übersetzungen (`DE`/`EN`/`LV`) | Jeder durch KI erzeugte Code oder Text muss vor dem Merge von einem Menschen geprüft (`Human-in-the-Loop`) und per `npm run build` verifiziert werden. |
| **Qualitätssicherung** | Synthetische Testläufe gemäß [`KI_BIAS_TESTKATALOG.md`](./KI_BIAS_TESTKATALOG.md) | Prüfung der Prompt-Antworten auf Würde, Ruhe und Sprachgleichwertigkeit | Ausschließlich mit frei erfundenen (synthetischen) Testdaten. |

---

## 3. Negativliste: Was strikt verboten ist (No-Go-Regeln)

> [!CAUTION]
> **Die folgenden 5 Verbote gelten ausnahmslos für alle Mitwirkenden und Bots:**

1. **Keine echten Mitgliederdaten in öffentliche KI-Tools:**
   Es ist strikt verboten, echte Check-ins, Reflexionen, E-Mail-Adressen oder Datenbank-Auszüge von Mitgliedern in öffentliche Chat-Oberflächen (z. B. freies ChatGPT, Claude Web, Übersetzungs-Webseiten) oder in Bug-Tickets einzufügen.
2. **Keine Geheimnisse oder API-Keys im Quellcode / Git:**
   API-Schlüssel (`sk-...`, `sk-or-...`, `gsk_...`), Service-Role-Keys von Supabase oder Passwörter dürfen niemals im Quellcode, in Commit-Nachrichten, in Issues oder in Screenshots hinterlegt werden. Nutzer-Keys dürfen auch nicht in die Cloud-Datenbank (`public.rooted_sync`) synchronisiert werden.
3. **Keine medizinischen, psychologischen oder therapeutischen Heilversprechen:**
   Prompts, UI-Texte und Dokumentationen dürfen niemals suggerieren, dass Rooted oder sein KI-Impuls eine Psychotherapie, medizinische Diagnose oder Krisenintervention ersetzt.
4. **Keine Beschämungs-, Druck- oder Verlustmechaniken:**
   Es dürfen keine Prompts oder Funktionen eingebaut werden, die Pausen bestrafen, Schuldgefühle erzeugen, Nutzer miteinander vergleichen oder biometrische/emotionale Auswertungen vornehmen.
5. **Keine ungeprüften autonomen Datenbank-Eingriffe:**
   Kein Bot oder KI-Agent darf unautorisiert produktive Supabase-Tabellen verändern oder löschen.

---

## 4. Regeln für Sandbox, Testdaten & Prompt-Änderungen

1. **Prinzip der synthetischen Testdaten:**
   Für alle Entwicklungs-, Debugging- und Bias-Tests sind ausschließlich fiktive Personas und die synthetischen Testfälle aus [`KI_BIAS_TESTKATALOG.md`](./KI_BIAS_TESTKATALOG.md) zu verwenden.
2. **Pflichtprüfung bei Prompt-Änderungen:**
   Wer den System-Prompt in [`src/utils/ai.ts`](../src/utils/ai.ts) oder [`src/components/AiChatDrawer.tsx`](../src/components/AiChatDrawer.tsx) ändert, prüft vor der Freigabe:
   - Werden weiterhin nur die minimal notwendigen Felder übertragen?
   - Bestehen die 3 Kernszenarien (Pause, niedrige Energie, ausgelassenes Vorhaben) in `DE`, `EN` und `LV` den Würde-Check?
3. **Lokale Entwicklungs-Trennung:**
   Lokale Tests erfolgen im Browser-`localStorage` oder gegen ein getrenntes Test-/Staging-Konto — niemals mit den Zugangsdaten fremder Mitglieder.

---

## 5. Meldeweg & Verantwortlichkeit

- **In der App:** Mitglieder können unpassende KI-Impulse sofort mit *„Passt nicht“* verwerfen und über den Kontakt-/Feedback-Kanal im Einstellungen-Modal melden.
- **Im Projektteam:** Verstöße gegen diese Richtlinie, versehentlich exponierte API-Keys oder auffällige KI-Ausgaben werden unverzüglich im Repository-Issue-Tracker bzw. direkt an den Projektverantwortlichen gemeldet, damit Schlüssel sofort rotiert und Prompts korrigiert werden können.

---

## 🔗 Weiterführende Dokumente

- [`ETHIK_LEITSAETZE.md`](./ETHIK_LEITSAETZE.md) — Die 6 verbindlichen Ethik-Leitsätze von Rooted (Issue #45)
- [`DATENFLUSS_UND_ANBIETERLISTE.md`](./DATENFLUSS_UND_ANBIETERLISTE.md) — Datenflüsse, Server-Regionen & AVV/DPF-Status (Issues #40 & #48)
- [`KI_RISIKOKLASSEN_EU_AI_ACT.md`](./KI_RISIKOKLASSEN_EU_AI_ACT.md) — Einordnung der KI-Funktionen nach EU AI Act (Issue #42)
- [`KI_BIAS_TESTKATALOG.md`](./KI_BIAS_TESTKATALOG.md) — Synthetischer Testkatalog für faire & würdevolle Impulse (Issue #43)
