# ⚖️ KI-Risikoklassen nach EU AI Act (Arbeitsdokumentation)

> **Strukturierte Arbeitseinordnung der optionalen KI-Funktionen von Rooted entlang der Risikopyramide der europäischen KI-Verordnung (EU AI Act — Verordnung (EU) 2024/1689) gemäß GitHub Issue #42.**
>
> *Hinweis: Dieses Dokument dient der internen technischen und ethischen Selbstprüfung (Compliance-by-Design) und stellt keine formelle Rechtsberatung dar.*

---

## 1. Überblick: Die Risikopyramide des EU AI Act & Rooted

Die europäische KI-Verordnung (EU AI Act) unterteilt KI-Systeme in vier Risikoklassen:
1. **Unzulässiges Risiko (Verbotene Praktiken, Art. 5):** z. B. Social Scoring, unterschwellige Manipulation, Emotionserkennung am Arbeitsplatz/in Bildungseinrichtungen, biometrische Echtzeit-Kategorisierung.
2. **Hohes Risiko (Hochrisiko-KI, Art. 6 & Anhang III):** z. B. Medizinprodukte/klinische Diagnostik, Kreditwürdigkeitsprüfung, Bewerberauswahl, Strafverfolgung, kritische Infrastruktur.
3. **Begrenztes Risiko (Transparenzpflichten, Art. 50):** KI-Systeme, die direkt mit natürlichen Personen interagieren (Chatbots, generative Text-Impulse), bei denen Nutzer klar erkennen müssen, dass sie mit einer KI interagieren.
4. **Minimales Risiko:** Einfache Assistenzfunktionen (z. B. reine Diktier-/Transkriptionswerkzeuge, Rechtschreibprüfung) ohne autonome Entscheidungsgewalt.

**Grundsatz in Rooted:**
Rooted ist ein nicht-kommerzielles bzw. mitgliederorientiertes **Self-Leadership- und Reflexionswerkzeug** (Alltagsstruktur, Werte-Kompass, Gewohnheits- und Fokus-Begleitung). Es ist **kein Medizinprodukt, kein Psychotherapie-Ersatz und kein Leistungsbewertungssystem**. Alle KI-Funktionen sind optional und fallen nach unserer Arbeitshypothese in die Klassen **Begrenztes Risiko (Art. 50)** bzw. **Minimales Risiko**.

---

## 2. Einordnung der 3 optionalen KI-Funktionen in Rooted

### 2.1 Funktion 1: Tages-KI-Impuls (`src/utils/ai.ts`)

| Kriterium | Einordnung für den Tages-KI-Impuls |
| :--- | :--- |
| **Kurzbeschreibung** | Erzeugt auf Knopfdruck im täglichen Check-in einen kurzen (2–3 Sätze), ermutigenden Reflexions-Impuls auf Basis des aktuellen Energie-Levels, des präsenten Zustands und des einen geplanten Kernschritts. Ohne API-Schlüssel erfolgt eine rein lokale, regelbasierte Textsynthese auf dem Gerät. |
| **Risikoklasse (Arbeitshypothese)** | **Begrenztes Risiko (Limited Risk — Art. 50 EU AI Act)** |
| **Begründung** | Es handelt sich um ein generatives Textsystem zur persönlichen Alltagsreflexion. Es trifft keine rechtlichen, medizinischen, finanziellen oder sozialen Entscheidungen über die Person. Die Hauptanforderung nach Art. 50 EU AI Act ist **Transparenz**: Das Mitglied muss jederzeit wissen, dass der Text von einer KI generiert wurde und auf welchen Eingaben er beruht. |
| **Umgesetzte Schutzmaßnahmen in Rooted** | 1. **Klare KI-Kennzeichnung:** Der Impuls ist in der UI explizit als *„KI-Impuls (Entwurf)“* bzw. *„Lokaler Impuls (Offline)“* gekennzeichnet.<br>2. **Erklärbarkeit („Warum dieser Impuls?“):** Direkt unter dem Impuls zeigt eine aufklappbare Erklärbox transparent die exakt 3 eingeflossenen Angaben (Energie-Level, Zustand/Bedürfnis, Kernschritt) an.<br>3. **Menschliche Souveränität (1-Klick-Verwerfen):** Das Mitglied kann jeden Impuls mit einem Klick auf *„Passt nicht — Impuls verwerfen“* sofort ausblenden oder durch einen neuen Entwurf ersetzen.<br>4. **Explizites Consent-Gate:** Vor dem ersten externen API-Aufruf muss das Mitglied der Datenübertragung aktiv zustimmen (`aiConsentGiven`). |

---

### 2.2 Funktion 2: KI Self-Leadership Coach (`src/components/AiChatDrawer.tsx`)

| Kriterium | Einordnung für den KI Self-Leadership Coach |
| :--- | :--- |
| **Kurzbeschreibung** | Dialogorientierter Chat-Begleiter („Rooted AI Companion“), der beim Strukturieren nächster machbarer 15-Minuten-Schritte, beim Auflösen von Prokrastination und beim freundlichen Wiedereinstieg nach einer Pause unterstützt. *(Standardmäßig über das Feature-Flag `ENABLE_AI_COACH_DRAWER = false` in `src/App.tsx` ausgeblendet, bis zur bewussten Freigabe).* |
| **Risikoklasse (Arbeitshypothese)** | **Begrenztes Risiko (Limited Risk — Art. 50 Abs. 1 EU AI Act)** |
| **Begründung** | Klassisches konversationelles KI-System (Chatbot). Nach Art. 50 Abs. 1 EU AI Act müssen Anbieter sicherstellen, dass natürliche Personen informiert sind, dass sie mit einem KI-System interagieren. Es findet kein Profiling für Dritte, keine therapeutische Diagnose und keine automatisierte Bewertung statt. |
| **Umgesetzte Schutzmaßnahmen in Rooted** | 1. **Eindeutige Bot-Identität:** Der Drawer trägt den klaren Titel *„Rooted AI Companion“* mit Bot-Icon und dem Hinweis auf direkte API-Kommunikation.<br>2. **Granulare Kontext-Kontrolle:** Über die Leiste *„Geteilter Kontext im Prompt“* entscheidet das Mitglied per Checkbox selbst, ob Identität/Werte, heutiger Check-in, Commitments oder Tages-Anker in den System-Prompt aufgenommen werden.<br>3. **Keine Schein-Antworten:** Ohne hinterlegten API-Key gibt der Coach eine ehrliche Meldung aus, statt eine KI- Konversation vorzutäuschen. |

---

### 2.3 Funktion 3: Spracheingabe / Audio-Transkription (`src/utils/whisper.ts` & `VoiceInputButton.tsx`)

| Kriterium | Einordnung für die Spracheingabe / Transkription |
| :--- | :--- |
| **Kurzbeschreibung** | Wandelt eingesprochene Sprachnotizen des Mitglieds beim Check-in oder im Coach-Drawer in geschriebenen Text um (entweder lokal über die Browser Web Speech API oder optional über einen eigenen Groq-/OpenAI-Whisper-Schlüssel). |
| **Risikoklasse (Arbeitshypothese)** | **Minimales bis Begrenztes Risiko (Minimal / Limited Risk)** |
| **Begründung** | Reine Speech-to-Text-Konvertierung (Diktierfunktion) zur Barrierefreiheit und Arbeitserleichterung. Es findet **keine Stimm- oder Emotionserkennung** (keine Auswertung von Tonfall, Stresspegel oder biometrischen Stimmmerkmalen) statt. Das transkribierte Ergebnis landet als normaler, editierbarer Text im Eingabefeld, bevor er gespeichert wird. |
| **Umgesetzte Schutzmaßnahmen in Rooted** | 1. **Bewusste Aktivierung (Push-to-Talk):** Das Mikrofon wird ausschließlich nach aktivem Klick auf den Mikrofon-Button und expliziter Zustimmung (`aiConsentGiven`) geöffnet.<br>2. **Volle Editierbarkeit:** Der transkribierte Text wird in das Textfeld eingefügt und kann vom Mitglied vor dem Speichern frei geprüft, korrigiert oder gelöscht werden.<br>3. **Keine dauerhafte Audio-Speicherung:** Das temporäre Audio-Blob wird nach der Transkription verworfen. |

---

## 3. Abgrenzung: Warum Rooted keine Hochrisiko- oder verbotene KI einsetzt

Um dauerhaft auszuschließen, dass Rooted in den Bereich **Verbotener KI-Praktiken (Art. 5)** oder **Hochrisiko-KI (Art. 6)** gerät, gelten folgende verbindliche Architektur-Schranken:

1. **Keine biometrische Kategorisierung oder Emotionserkennung (Art. 5 Abs. 1 lit. f & g):**
   - Das Energie-Level (`Niedrig`, `Mittel`, `Hoch`) wird ausschließlich durch **bewusste Selbstauskunft des Mitglieds** per Klick ausgewählt — niemals durch Stimm-, Gesichts- oder Verhaltensanalyse abgeleitet.
2. **Kein Social Scoring & keine Verhaltensmanipulation (Art. 5 Abs. 1 lit. a–c):**
   - Es gibt kein Punktesystem, kein Ranking zwischen Mitgliedern, keine Verlustmechanik („Streak verloren“) und keinen algorithmischen Druck, der Schwächen oder Erschöpfung ausnutzt.
3. **Keine medizinische oder psychotherapeutische Zweckbestimmung (Anhang III):**
   - Rooted stellt keine Diagnosen, bewertet keine psychischen Störungsbilder und gibt keine Heilversprechen ab. Die System-Prompts sind strikt auf **alltagspraktische Selbstführung (Self-Leadership)**, ruhige Erdung und kleine machbare Handlungsschritte begrenzt.
4. **Keine Weitergabe an Arbeitgeber, Versicherungen oder Dritte:**
   - Alle Daten gehören dem Mitglied allein. Es existiert keine Schnittstelle zur Leistungsüberwachung durch Dritte.

---

## 4. Zusammenfassende Risiko-Matrix

| KI-Komponente | Modul / Datei | EU AI Act Einstufung | Kernpflicht nach EU AI Act | Status in Rooted |
| :--- | :--- | :--- | :--- | :--- |
| **Tages-KI-Impuls** | `src/utils/ai.ts`, `MinimalView.tsx` | **Begrenztes Risiko** (Art. 50) | Transparenz über KI-Charakter & Eingabedaten | ✅ Umgesetzt (KI-Label, „Warum dieser Impuls?“, Consent-Gate, „Passt nicht“-Button) |
| **KI Self-Leadership Coach** | `src/components/AiChatDrawer.tsx` | **Begrenztes Risiko** (Art. 50) | Erkennbarkeit der KI-Interaktion | ✅ Umgesetzt (Bot-Kennzeichnung, Kontext-Checkboxen; aktuell per Feature-Flag deaktiviert) |
| **Spracheingabe (Whisper / Web Speech)** | `src/utils/whisper.ts`, `VoiceInputButton.tsx` | **Minimales Risiko** | Transparenz bei externer API-Nutzung | ✅ Umgesetzt (Push-to-Talk, Consent-Gate, reine Text-Transkription ohne Stimm-Profiling) |

---

## 🔗 Weiterführende Dokumente

- [`DATENFLUSS_UND_ANBIETERLISTE.md`](./DATENFLUSS_UND_ANBIETERLISTE.md) — Datenflüsse, Server-Regionen & AVV/DPF-Status (Issues #40 & #48)
- [`KI_BIAS_TESTKATALOG.md`](./KI_BIAS_TESTKATALOG.md) — Synthetischer Testkatalog gegen Vorurteile & Beschämung (Issue #43)
- [`ETHIK_LEITSAETZE.md`](./ETHIK_LEITSAETZE.md) — Die 6 verbindlichen Ethik-Leitsätze von Rooted (Issue #45)
- [`KI_RICHTLINIE.md`](./KI_RICHTLINIE.md) — Interne Richtlinie für den Einsatz von KI & Bots (Issue #46)
