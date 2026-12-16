# Rooted Compass V2 · Musik und Sprachkreis

## In der lokalen App

Über das Kompass-Symbol rechts oben öffnet sich das Menü. Unter **Hintergrundmusik** startet ein Tipp auf einen Titel die Wiedergabe. Erneutes Tippen pausiert sie. Der Spiegel hat einen eigenen Knopf zum Abspielen und Pausieren. Beim nächsten Laden bleibt der Ton aus, bis jemand ihn startet.

| Stück | Klang |
| --- | --- |
| [Am Ufer](../src/components/compassV2/audio/ufer.mp3) | Handpan mit ruhigem Puls |
| [Erstes Licht](../src/components/compassV2/audio/licht.mp3) | Weiches Klavier mit langen Pausen |
| [Weite](../src/components/compassV2/audio/weite.mp3) | Flächige Klänge mit langsam ausklingenden Schalen |

Die drei Instrumentalstücke laufen als Schleifen. Sie werden bei Auswahl von der App geladen. Es gibt keinen externen Musikdienst. Die Auswahl, die Lautstärke und die Einstellungen der Präsenz werden für das jeweilige Konto in diesem Browser gespeichert.

In **Präsenz** die Zahl in der Mitte antippen oder mit Plus und Minus einstellen. Möglich sind 1 bis 180 ganze Minuten. Die Schnellwahl reicht bis 60 Minuten. „Ohne Impulse“ blendet die Textimpulse aus. Für eine stille Sitzung zusätzlich unter Musik „Stille“ auswählen. Die Musik der übrigen App pausiert währenddessen. Nur abgeschlossene Sitzungen zählen in den Insights.

## Zwei feste Termine pro Tag

Im **Kreis → Platz am Feuer** stehen täglich der Morgenkreis von **08:00 bis 08:30** und der Abendkreis von **20:00 bis 20:30** bereit. Es gilt die Berliner Ortszeit, auch beim Wechsel zwischen Sommer- und Winterzeit. Jeder Termin hat acht Plätze. Beendete Standardrunden bleiben am gewählten Tag sichtbar. Nur im lokalen Plan sind eigene Zeiten möglich. Sie erzeugen keinen Live-Raum.

Der Kalender zeigt die beiden Termine auch ohne Buchungen. Allein durch die Anzeige oder eine Reservierung entsteht kein Daily-Raum. Erst beim bestätigten Beitritt zur laufenden Runde wird der Raum angefragt. Solange die gemeinsame Kalenderfunktion ausgeschaltet ist, bleiben Reservierungen im aktuellen Browser.

## Was kostet eine Runde?

Daily zählt pro verbundener Person und Minute. Bei ausschließlicher Audioübertragung sind monatlich 10.000 Teilnehmendenminuten frei. In der nächsten Stufe bis 100.000 fallen 0,00099 USD je zusätzlicher Teilnehmendenminute an. Die Rechnung setzt ein ungenutztes Freikontingent und 30 Tage im selben Abrechnungsmonat voraus. [Daily-Preise und Mengenstaffel](https://www.daily.co/pricing/video-sdk/)

| Nutzung für je 30 Minuten | Minuten pro Monat | Daily-Audiokosten |
| --- | ---: | ---: |
| 4 Personen morgens und abends | 7.200 | 0,00 USD |
| 8 Personen einmal täglich | 7.200 | 0,00 USD |
| 8 Personen morgens und abends | 14.400 | 4,36 USD |
| 8 Personen viermal täglich | 28.800 | 18,61 USD |

Weitere Termine und andere Anwendungen im selben Daily-Konto zählen mit. Hosting, Supabase, eventuelle Steuern und sonstige Dienste sind nicht eingerechnet. Sobald in einer Sitzung ein Videotrack übertragen wird, kann der höhere Tarif greifen. Darum beschränkt die Implementierung die Senderechte im Raum und im Zugangstoken auf Audio. [Daily-Anleitung für reine Audioräume](https://docs.daily.co/docs/guides/features/audio-only)

## Zugang im Kalender

**Kreis auswählen** zeigt weiterhin die drei Beispielräume. Die Demo greift auf kein Mikrofon zu. Der echte Zugang erscheint separat unter **Kreis → Platz am Feuer** in den beiden Zeitfenstern. Wer spontan kommt, kann einen freien Platz auch nach Beginn belegen. Jede Startzeit bildet genau einen Raum. Die benannten Beispielräume haben keine Live-Verbindung.

1. Die [Migration](../supabase/migrations/20261216175620_rooted_fire.sql) richtet zwei Kalenderfunktionen für angemeldete Konten ein. Reservierungen laufen nach 30 Minuten ab. Die nächste Buchungsänderung entfernt abgelaufene Einträge.
2. In den [Supabase-Secrets der Edge Function](https://supabase.com/docs/guides/functions/secrets) nur den serverseitigen `DAILY_API_KEY` hinterlegen. Die erlaubte Origin ist `https://rooted-self-leadership-compass.vercel.app`. Für eine separate Testumgebung `ROOTED_APP_ORIGIN` z. B. auf `http://localhost:5173` setzen.
3. [rooted-fire](../supabase/functions/rooted-fire/index.ts) prüft den Sitzungstoken über Supabase Auth und die eigene Reservierung über die RPC. Die vorgeschaltete Legacy-JWT-Prüfung ist für die ES256-Sitzungen dieses Projekts deaktiviert. Der Statusaufruf fragt nur die Erreichbarkeit mit Daily-Schlüssel ab und liefert ein boolesches Ergebnis, keine Teilnehmer oder Raumdaten. Das Ergebnis wird pro Instanz eine Minute lang wiederverwendet.
4. Die Produktion nutzt den gemeinsamen Kalender. Für Testumgebungen `VITE_ROOTED_CIRCLES=true` und `VITE_ROOTED_VOICE=true` beim Build setzen. Explizites `false` deaktiviert die jeweilige Funktion. Ein fehlender oder abgelehnter Daily-Schlüssel sperrt den Sprachbeitritt, die Sitzplätze bleiben buchbar.
5. Mit zwei separaten Testkonten auf zwei Geräten denselben künftigen Termin reservieren. Zur Startzeit „Sprachraum öffnen“ auswählen, Anzeigenamen prüfen und stumm beitreten. Ton in beide Richtungen, Stummschalten, Handzeichen, Mikrofonverweigerung, Verlassen, Wiedereintritt und Ablauf nach 30 Minuten prüfen. Ein drittes Konto ohne Reservierung darf keinen Zugang erhalten.

## Daten und Betriebsgrenzen

Der Kalender gibt dem Client Zeit, Platzanzahl und die eigene Reservierung. Die Funktion prüft Konto, Startzeit und eigene Buchung. Sie erzeugt einen privaten [Daily-Raum](https://docs.daily.co/reference/rest-api/rooms/create-room) mit maximal acht Plätzen und ein [Zugangstoken](https://docs.daily.co/reference/rest-api/meeting-tokens/create-meeting-token) für diesen Raum bis zum Ende der Runde. Der Anzeigename und eine je Termin abgeleitete Teilnehmerkennung gehen an Daily. Bei Verbindung verarbeitet Daily außerdem technische Verbindungsdaten und bei Mikrofonfreigabe Audio. Rooted startet keine Aufzeichnung und keine Transkription.

Vor einem öffentlichen Start sind Anbieterhinweise, Löschfristen, Verantwortlichkeiten für Moderation, Missbrauchsmeldungen und ein Kostenalarm zu klären. Die Tests im Repository simulieren die Dienstaufrufe und den Sprachclient. Ein echter Anruf mit zwei Geräten steht aus.
