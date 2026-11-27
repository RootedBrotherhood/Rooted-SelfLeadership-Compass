# Rooted — Dein persönlicher Raum für Klarheit & Ausrichtung 🌱

> Ein ruhiges, fokussiertes Self-Leadership-Werkzeug für den Alltag. Gebaut als leichtgewichtige, lokale Web-App.

---

## 🚀 Schnellanleitung: App starten

1. **Terminal im Projektverzeichnis öffnen:**
   ```bash
   cd /Users/l17l/Documents/antigravity/lucid-noether
   ```

2. **Lokalen Entwicklungsserver starten:**
   ```bash
   npm run dev
   ```

3. **Im Browser öffnen:**
   Rufe `http://localhost:5173` in Safari, Chrome oder Firefox auf.
   (Die App funktioniert sowohl am Desktop als auch auf dem Smartphone im gleichen Netzwerk oder mit responsiver Ansicht).

---

## 🌿 Was im MVP bereits funktioniert

1. **Tagesübersicht & Timeline:**
   - **Zeitlich geplante Termine & Zeitblöcke** in chronologischer Reihenfolge.
   - **Flexible Aufgaben ohne feste Uhrzeit** („Flexibel heute“) separat dargestellt.
   - Schnelles Vor- und Zurückspringen zwischen Tagen (`< Gestern`, `Heute`, `Morgen >`) oder Datumsauswahl per Kalenderfeld.
   - Erstellen, Bearbeiten, Abhaken und Löschen (mit Sicherheitsabfrage).
   - **Bewusstes Verschieben:** Unerledigte Aufgaben früherer Tage werden nicht stillschweigend gelöscht, sondern freundlich angezeigt und können mit 1 Klick auf den aktuellen Tag geholt oder auf morgen verschoben werden.
   - **Einmaliger .ics-Export:** Bei jedem zeitlich geplanten Eintrag gibt es einen Download-Button für eine Standard-`.ics`-Datei (keine Live-Verbindung, reiner Dateidownload).

2. **Kurzer Morgen-Check-in:**
   - 3 Energielevel: *Niedrig (sanft)*, *Mittel (ausgewogen)*, *Hoch (tatkräftig)*.
   - „Was ist gerade präsent und was brauche ich heute?“
   - „Was ist heute mein wichtigster machbarer Schritt?“ mit Button **„In Tag übernehmen“**, der die Aufgabe direkt als Tagesfokus in die Timeline einbettet.
   - Eingaben bleiben beim Wechsel zwischen Tagen und Tabs automatisch erhalten.

3. **Ziele & Richtung:**
   - Eigene Lebensbereiche/Ziele anlegen mit persönlichem *„Warum mir das wichtig ist“*.
   - Verknüpfte nächste Schritte einsehen.
   - Schnelleingabe: Direkt aus einem Ziel einen nächsten Schritt für den heutigen Tag einplanen.

4. **Abend-Rückblick:**
   - Drei ruhige Reflexionsfragen: *Was hat heute geholfen?*, *Was habe ich beobachtet?*, *Was darf morgen einfacher sein?*.
   - Kein Leistungsdruck, keine Bewertung oder Schuldgefühle.

5. **Sanfte Baum-Metapher:**
   - Organisch wachsender Baum mit sichtbarem Wurzelwerk.
   - Entwickelt sich stufenweise mit den Tagen, an denen du die App nutzt (1 Tag Keimling, 2–4 Tage Setzling, 5–9 Tage junger Baum, 10+ Tage verwurzelter Baum).
   - **Kein Fortschrittsverlust:** Wenn du ein paar Tage aussetzt, bleibt der Stand erhalten – die Wurzeln warten geduldig im Erdreich.

6. **Datenschutz & Backup:**
   - **100% lokal im Browser** (`localStorage`), keine externen Cloud-Dienste, keine Tracker.
   - Vollständiger **JSON-Export & Import** mit Bestätigungsschutz vor dem Überschreiben.
   - Beispieldaten zum sofortigen Ausprobieren mit einem Klick ladbar oder leer startbar.

---

## 🔒 Wo liegen meine Daten und wie sichere ich sie?

- Deine Daten liegen ausschließlich im lokalen Speicher deines Browsers (`localStorage`).
- **Wichtig:** Wenn du den Browser-Cache/Websitedaten leerst oder ein privates Inkognito-Fenster schließt, werden lokale Daten gelöscht.
- **Empfehlung:** Lade im Tab **„Backup & Speicher“** regelmäßig mit dem Button **„Backup herunterladen (.json)“** eine Sicherungskopie herunter.

---

## 📅 Ausblick: Echte Kalenderintegration (Google / Apple)

Im MVP haben wir bewusst auf eine unsichere oder komplexe Live-Integration verzichtet und stattdessen den ehrlichen **.ics-Dateiexport** gewählt.

### Was wäre für eine echte Synchronisation künftig nötig?
1. **Google Kalender:**
   - Registrierung in der Google Cloud Console & Erstellung einer OAuth 2.0 Client ID.
   - Implementierung des OAuth-Consent-Flows (Nutzer meldet sich mit Google an).
   - Einbindung der Google Calendar API v3 (REST-Calls mit Access Token / Refresh Token).
   - Konfliktmanagement (Was passiert, wenn ein Termin in Google und in Rooted gleichzeitig geändert wird?).
2. **Apple Kalender / iCloud:**
   - Apple bietet keine einfache Web-OAuth-API wie Google.
   - Erfordert CalDAV-Protokoll oder ein anwendungsspezifisches Apple-ID-Passwort über einen gesicherten Server.
3. **Datenschutz- & Sicherheitsfragen:**
   - Sobald Tokens oder Kalenderdaten über einen Server fließen, wird ein sicheres Backend mit Verschlüsselung, Cookie-/Session-Management und eine DSGVO-Datenschutzerklärung erforderlich.
4. **Empfohlener nächster Schritt:**
   - Teste zuerst 3–7 Tage lang die Timeline und den manuellen .ics-Export.
   - Wenn du feststellst, dass du deine Termine tatsächlich in beiden Systemen synchronisieren musst, wäre eine leichtgewichtige Google-Calendar-OAuth-Anbindung als Option 1 der pragmatischste erste Schritt.

---

## 🧭 Leitfragen für deinen Test

Stelle dir nach einigen Tagen folgende 3 Fragen:
1. *Hat mir der Morgen-Check-in geholfen, mich weniger getrieben und fokussierter zu fühlen?*
2. *Waren die Tagesansicht und die Unterscheidung zwischen festen Zeiten und flexiblen Aufgaben im Alltag intuitiv?*
3. *Welche eine Sache hat mir gefehlt – und was konnte ich getrost weglassen?*
