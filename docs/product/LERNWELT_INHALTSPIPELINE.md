# Redaktionelle Inhaltspipeline: Vom Buchkapitel zur Lernwelt-Lektion (Issue #25)

Dieses Dokument definiert den redaktionellen und strukturellen Übersetzungsprozess (**Layered Chunking**), mit dem Inhalte aus dem Buch *„Die vergessene Beziehung“* (`src/data/bookChapters.ts`) und dem *10-Tage-Reset* (`src/data/resetCurriculum.ts`) in interaktive Kapitel-Welten (`ChapterWorld`), kompakte Lektionen (`LernweltLesson`) sowie Lexikon-Einträge (`KnowledgeTopic`) überführt werden.

---

## 1. Leitprinzip: Layered Chunking & Zeitkorridor

Buchkapitel (8–16 Minuten Lesezeit bzw. vollständige Hörbuch-Kapitel) sind für tiefes, lineares Eintauchen im **Buch-Modus** konzipiert. Die **Lernwelt** ergänzt das Buch um handlungsorientierte Mikro-Einheiten für den Alltag:

| Ebene | Datenmodell | Umfang / Zielkorridor | Zweck |
| :--- | :--- | :--- | :--- |
| **Buch-Kapitel** | `BookChapter` | 8–16 Min. Lesen / volles Hörbuch | Ungekürzte Primärquelle, Erzählung, Kontext und Fußnoten im Buch-Tab |
| **Kapitel-Welt** | `ChapterWorld` | 2–4 Lektionen je Welt | Thematisches Übungsfeld mit geordneter Progression vom Verstehen ins Erleben |
| **Lernwelt-Lektion** | `LernweltLesson` | **3–8 Min. Gesamtdauer** (2–4 Min. Impuls + 1–5 Min. Praxis) | Konkreter Alltags-Einstieg, ein Kerngedanke, eine Resonanzfrage und eine machbare Mini-Übung |
| **Lexikon & Wiki** | `KnowledgeTopic` | 30 Sek. Kurzdefinition / 2–3 Min. Wiki-Artikel | *Answer-first*-Nachschlagewerk (jederzeit offen über Vorder- und Hintereingang) |

> **Audio-Regel:** Kurze Audio-Impulse in Lektionen bleiben unter **5 Minuten** (`audioUrl`). Vollständige Hörbuch-Kapitel verbleiben im Buch-Modus und sind über den direkten Kapitel-Link erreichbar.

---

## 2. Standard-Anatomie einer `LernweltLesson`

Jede Lektion folgt einem verbindlichen 6-Schritte-Aufbau, damit Nutzerinnen und Nutzer ohne kognitive Überlastung vom Lesen ins körperliche Erleben kommen:

1. **Metadaten & Dauer (`title`, `subtitle`, `durationMinutes`, `order`)**
   - Klare, einladende Benennung ohne Leistungsdruck.
   - Zielkorridor: **3–8 Minuten Gesamtdauer**.
2. **Alltags-Einstieg (`everydayEntry`)**
   - **1–2 Sätze, maximal 35 Wörter.**
   - Holt den Menschen in einer sofort wiedererkennbaren Alltagssituation ab (z. B. Bildschirm-Apnoe am Schreibtisch, Griff zum Smartphone bei Unruhe, vorschnelles „Ja“ im Gespräch).
3. **Kern-Impuls (`coreTeaching` + optional `pullQuote`)**
   - **150–250 Wörter.**
   - Bewahrt die Original-Essenz, Sprache und Metaphern des Buches (z. B. *Rucksack voller Steine*, *trüber See*, *Ausatmen als Bremspedal*).
   - Vermittelt genau **einen** tragenden Gedanken pro Lektion statt akademischer Vollständigkeit.
4. **Resonanz-Check (`resonanceQuestion`)**
   - **Genau 1 offene Selbstkontakt-Frage.**
   - **Kein Schul-Quiz:** Es gibt keine Multiple-Choice-Prüfung, keine Richtig/Falsch-Bewertung und keine Beschämung. Die Frage lädt zum kurzen Innehalten oder einer optionalen Notiz ein.
5. **Geführte Praxis & Wenn-Dann-Anker (`practice: LernweltPractice`)**
   - **Konkrete Übung (1–5 Minuten)** mit integriertem Timer und sanfter Anleitung (`instructions`).
   - **Wenn-Dann-Übersetzung (`whenThenPrompt`):** Konfigurierbarer Alltagsanker nach dem Muster *„Nach dem [Anker] mache ich [Mini-Übung]“* (`defaultAnchorMoment` + `defaultActionText`).
   - **Mini-Version (`miniVersion`):** Maximal **30 Sekunden** (2-Minuten-Regel / kleinste wirksame Form für volle Tage, die zu 100 % als Präsenz zählt).
   - **Wahlfreiheit beim Übernehmen:** Nur für heute vormerken, als täglichen Kompass-Anker speichern oder als **7-Tage-Experiment** (an 3 frei wählbaren Tagen der Woche) testen.
6. **Bidirektionale Verknüpfung (`sourceChapterId`, `linkedTopicIds`)**
   - Jede Lektion verweist zurück auf das Ursprungskapitel im Buch (`sourceChapterId`) und verknüpft 1–3 passende Begriffe im Lexikon (`linkedTopicIds`), die beim Abschluss ins persönliche Regal (*„In deinem Regal“*) aufgenommen werden.

---

## 3. Wiederverwendung vs. Neuformulierung (Mapping-Matrix)

Um Redundanz zu vermeiden und gleichzeitig die didaktische Qualität der Lernwelt zu sichern, gilt folgende Zuordnung zwischen `bookChapters.ts` und `lernweltCatalog.ts`:

| Baustein in der Lernwelt | Quelle / Status | Redaktionelle Regel |
| :--- | :--- | :--- |
| `coreTeaching` (150–250 Wörter) | **Verdichtet aus Buchkapitel** (`contentMarkdown` & `essence.coreInsight`) | Zentrale Buch-Metapher und Kernaussage beibehalten; auf einen klaren Fokus pro Lektion kürzen |
| `pullQuote` | **Wiederverwendet** aus `quotes[0].text` oder `essence.coreInsight` | Unverändertes Originalzitat aus dem Buch als visueller Ruhepunkt |
| `practice.title` & Grundidee | **Weiterentwickelt** aus `questAction` / `habitDraft` | Bestehende Kapitel-Übung (z. B. Box-Atmung, Physiologischer Seufzer, 90-Sekunden-Welle) in Timer-Schritte überführen |
| `everydayEntry` (≤ 35 Wörter) | **Neu formuliert** | Konkreter, sensorischer Alltags-Moment als unmittelbarer Einstieg (1–2 Sätze) |
| `resonanceQuestion` | **Neu formuliert / geschärft** aus `essence.reflectionPrompt` | Gegenwartsbezogene Wahrnehmungsfrage im Körper/Alltag ohne analytisches Zerdenken |
| `whenThenPrompt` & `miniVersion` (≤ 30 Sek.) | **Neu formuliert** | Konkrete Implementierungs-Intention (*„Nach dem [Anker] …“*) plus 30-Sekunden-Minimalform |
| `safetyNotice` & `safetyChecklist` | **Neu formuliert (Pflicht)** | Trauma-sensible und HWG-konforme Rahmung für jede Körper-, Stille- und Atemübung |

---

## 4. Verbindliche HWG-, MDR- & Trauma-Sensibilitäts-Checkliste

Alle Texte in Lektionen, Übungen und Lexikon-Artikeln müssen vor Veröffentlichung diese Prüfkriterien erfüllen:

1. **Einladende Sprache statt Imperativ-Zwang**
   - Formulierungen wie *„Wenn du magst, lade deinen Atem ein …“* oder *„Prüfe, was sich heute stimmig anfühlt“* statt starrer Befehle.
2. **Wahlfreiheit der Augen- und Körperhaltung**
   - Jede Stille- und Atemübung nennt explizit die Option, die **Augen offen zu lassen** (ruhiger Blick auf einen Punkt im Raum) und die Sitz- oder Stehhaltung jederzeit anzupassen.
3. **Außen-Anker gleichwertig neben Innen-Anker**
   - Wem der Fokus auf den Atem oder das Körperinnere heute eng oder unruhig wird, bekommt immer einen **Außen-Anker** angeboten: Fußsohlen auf dem Boden spüren, Gewicht auf der Sitzfläche wahrnehmen oder drei Dinge im Raum benennen.
4. **Sanfter Einstiegskorridor (1–5 Minuten)**
   - Keine Überforderung durch erzwungene lange Sitzzeiten in Einstiegslektionen; bereits 30–60 Sekunden bewusster Selbstkontakt gelten als vollständiger Erfolg.
5. **Keine erzwungene Hyperventilation oder extremes Luftanhalten**
   - In der selbstgeführten App-Praxis werden ausschließlich sanfte, regulierende Atemformen angeleitet (natürlicher Atemfluss, betontes Ausatmen, Physiologischer Seufzer, sanfte 4-4-Box-Atmung ohne Pressdruck). Intensive Breathwork-Formen werden klar als optional und für einen begleiteten Rahmen eingeordnet.
6. **Klarer Abbruch- und Sicherheitshinweis (`safetyNotice`)**
   - Expliziter Hinweis: Bei Schwindel, Enge, Herzrasen oder innerer Überflutung sofort zum natürlichen Atem zurückkehren, die Augen öffnen und im Raum orientieren.
7. **Saubere HWG-/MDR-Abgrenzung (Kein Heilversprechen)**
   - Wissenschaftliche Studien (z. B. zu Herzratenvariabilität, Affektbenennung oder zyklischem Seufzen) werden ehrlich als **ermutigende Hinweise zur Selbstregulation und Alltagsachtsamkeit** eingeordnet – niemals als medizinische Diagnose, Therapie oder Heilversprechen bei psychischen oder körperlichen Erkrankungen.
