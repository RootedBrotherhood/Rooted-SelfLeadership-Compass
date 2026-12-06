# Rooted Self-Leadership Compass — Agentenregeln

Vite/React/TypeScript-PWA auf Vercel, Daten in Supabase. Produktkontext: `docs/product/ROOTED_CONTEXT.md`. Issue umsetzen und PR öffnen; Lasse prüft und merget selbst.

## Harte Regeln

- `RootedState.version` bleibt **1**. Neue Felder nur optional und in `loadRootedState` durchreichen.
- Keine Verluste, Ranglisten oder Schlösser (`ROOTED_CONTEXT` §08). Kein Druck, keine Schuld-Appelle.
- UI auf Deutsch; neue öffentliche Texte DE und EN, wenn das Issue es verlangt. Sichtbare Strings nicht hardcoden.
- Datenschutztexte ehrlich: keine unbelegten Aussagen wie „privat“, „verschlüsselt“ oder „100 % lokal“.
- Secrets, API-Keys und personenbezogene Daten weder in Code, Commits, Issues noch in die PR-Beschreibung. `.env` bleibt lokal; nur `.env.example` ohne Werte.
- Kein SQL gegen das lebende Supabase ausführen. SQL steht im PR-Body, Lasse führt es selbst aus.
- KI-Funktionen hinter Feature-Flags. API-Keys nicht in den Sync-Payload (`uploadStateToSupabase`).
- Kleine Diffs, nur das Issue. Offene PR-Konfliktzonen meiden, wenn das Ticket das sagt.
- Nicht mergen, nicht nach Production deployen.

## Design-Prinzipien

- Wenig Worte: höchstens etwa 25 sichtbare Wörter pro Screen (Titel, Lead, Kacheln, primärer CTA). Details (Datenschutz, Anbieter, Theorie) nur auf Nachfrage hinter einem kurzen Info-Link, nicht im Fluss.
- Ein primärer CTA pro Screen. Zeigen statt erklären. Kacheln und Handlungen vor Textwänden.
- Dichte und Ruhe wie die überarbeitete Heute-Ansicht (`MinimalisticModeView.tsx`).
- Overlays: auf dem Handy Vollbild inkl. Safe Areas; auf dem Desktop ein großes Sheet (ca. 960–1100px oder Vollfläche), keine kleinen Karten (`max-w-xl` / `max-w-lg`). Schließen, Escape, Fokusfalle und `prefers-reduced-motion` bleiben.
- Typografie und Abstand nur aus den Tokens in `src/index.css` (Inter, Source Serif 4, `--accent` `#56705A`). Keine neuen Paletten.
- Kein sichtbares „Pilot“-Label auf Inhalte, die der Beginn der Grundstufe sind. Buch und Hörbuch nicht als getrennte Einstiege.
- Ebenen statt Akkordeons: Inhalte öffnen bei Bedarf eine volle Ebene; einfache Aktionen dürfen inline bleiben.
- Mobil keine verschachtelten Buttons oder mehreren Hauptaktionen pro Zeile. Seltene Optionen liegen hinter „…“ oder in einer Ebene.
- Wenige sichtbare Kästchen, Toggles und Einstellungen; Details erscheinen erst auf Nachfrage.
- Keine Tour-Buttons in Sektionsköpfen. Touren erscheinen einmal beim Erstbesuch und später über Einstellungen → „Einführung erneut ansehen“.
- Referenz für Dichte und Ruhe ist die Heute-Seite (`src/components/MinimalisticModeView.tsx`). Nur Tokens aus `src/index.css` verwenden.

## Design-Regeln

- Typ-Stufen: `t-title-xl`, `t-title`, `t-body-l`, `t-body`, `t-label`, `t-meta` (siehe `docs/product/DESIGN_TOKENS.md`).
- Serif (Source Serif 4, Gewicht 400) nur für große Titel; kleine Überschriften und Fließtext in Inter.
- Keine neuen `font-bold`, `font-semibold`, `uppercase`, weiten Laufweiten oder 9–11px-Texte.
- Keine neuen Hex-Farbklassen, kleinen Pillen oder Serif-Klassen für kleine Texte.
- Touchflächen mindestens 44 × 44 px; Abstände im 4px-Raster.
- Baseline nicht erhöhen; bei gesunkenen Werten mit `npm run design:baseline` senken.

## Ablauf pro Issue

1. **Planen.** Issue und betroffene Dateien lesen. Kurzer Plan: Ziel, Dateien, Risiken, Testansatz. Erst dann Code.
2. **Lesen.** Vorhandenen Code und `ROOTED_CONTEXT` prüfen, bevor etwas Neues entsteht.
3. **Kleiner Diff.** Eigener Branch, z. B. `feat/<kurz>` oder `fix/<kurz>`.
4. **Prüfen.** `npm test`, `npm run typecheck`, `npm run build`. Es gibt kein `lint`-Skript — keines anlegen, außer das Issue verlangt es. Bei Fehlern die Ursache beheben, nicht Symptome überdecken.
5. **PR.** Nicht mergen. Beschreibung nach der Vorlage unten. CI (`.github/workflows/ci.yml`) muss grün werden.

## Rollen-Checklisten

Keine Extra-Agenten. Vor dem PR selbst abhaken.

**Plan**
- [ ] Ziel und Nicht-Ziele des Issues klar
- [ ] Betroffene Dateien und Datenflüsse genannt
- [ ] Risiko für bestehende Nutzerdaten und offene PRs geprüft

**Sicherheit und Datenschutz**
- [ ] Keine Secrets im Diff
- [ ] Keine Keys oder Journaldaten im Sync
- [ ] RLS/Auth nicht geschwächt
- [ ] Nutzereingaben nicht unsicher nach HTML
- [ ] Datenschutztexte unverändert ehrlich
- [ ] SQL nur im PR-Body, nicht ausgeführt

**Tests**
- [ ] Verhalten getestet, nicht nur Implementierung
- [ ] `npm test`, `npm run typecheck`, `npm run build` grün (Ausgabe in die PR)
- [ ] Bei Buildfehlern erst die Ursache beheben

**UI und i18n (DE/EN)**
- [ ] Texte vollständig, Ton ruhig, kein Druck
- [ ] DE und — wo verlangt — EN vorhanden und konsistent
- [ ] Tastatur, Fokus, Kontrast, `prefers-reduced-motion`
- [ ] Keine Verluste, Ranglisten, Schlösser
- [ ] Design-Prinzipien oben eingehalten (Wortbudget, Ebenen statt Akkordeons, Overlays groß)
- [ ] Wortbudget und Overlay-Regeln eingehalten; Heute-Ansicht als Dichte-Referenz

## Definition of Done

- Issue-Akzeptanzkriterien erfüllt und Checklisten oben erledigt
- Prüfbefehle grün, Nachweis in der PR
- Screenshots bei UI-Änderungen (DE, ggf. EN, Mobil wenn relevant)
- SQL-Abschnitt ausgefüllt oder ausdrücklich „Kein SQL“
- PR bereit zur Review, aber nicht gemergt

## Niemals

- `main` direkt pushen oder selbst mergen
- Live-Supabase ändern oder Migrationen anwenden
- Secrets, Adressen oder Steuer-IDs in Repo, Issue oder PR
- Nutzerdaten löschen, still überschreiben oder als Seed verwenden
- Therapie-, Wirkungs- oder Sicherheitsversprechen erfinden
- ECC, Extra-Agenten, MCP-Server oder Auto-Learning installieren
- `RootedState.version` erhöhen
- Den CI-Workflow aus PR #5 duplizieren

## PR-Vorlage

```markdown
## Zusammenfassung
Was und warum. Fixes #<nr>

## Änderungen
- …

## Tests
npm test
npm run typecheck
npm run build

Ausgabe kurz anhängen.

## Screenshots
(oder: keine UI-Änderung)

## SQL (von Lasse auszuführen)
Kein SQL.

oder die Statements im SQL-Block. Noch nicht gegen Live-Supabase ausgeführt.

## Checklisten
Plan / Sicherheit / Tests / UI: erledigt.

## Offene Punkte
…
```
