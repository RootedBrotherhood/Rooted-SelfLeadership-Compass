# Werte-Pfad

Light Skills wachsen Tag für Tag. Die Liste in `src/data/valuePathCatalog.ts` ist die Quelle. Ein neuer Tag braucht keinen neuen Ablauf.

## Einen Tag anfügen

1. In `src/data/valuePathCatalog.ts` einen Eintrag ans Ende setzen. `lessonId` ist der Schlüssel, `order` die nächste Zahl. Wert, Light Skill, Übung, Schatten und Licht bleiben kurz. `icon` ist optional: der Dateiname in `src/assets/icons/values/` ohne `.svg`. Eine neue Datei in diesem Ordner wird von selbst erkannt.
2. Dieselbe `lessonId` an die Lektion hängen.
   - Lernwelt: die `id` der Lektion in `src/data/lernweltCatalog.ts`. „Lektion abschließen“ im Player öffnet die Karte.
   - Tagesvideo der ersten zehn Tage: die `id` in `RESET_VIDEO_LESSONS`, zum Beispiel `reset-video-day-1`. Im Reset schließt „Lektion abschließen“ die Tageslektion ab.
3. Fehlt der Katalogeintrag, die Lektion ist aber ein späterer Tag (`value-day-11` oder `reset-video-day-11`), zeigt die App „Neue Lektion folgt.“

Aufnehmen hängt am Abschluss dieser Lektion, nicht am Kalenderdatum. Ein versäumter Samen bleibt in der Spiegelung und wartet. Wert und Skill starten auf Stufe 1.

Die Reset-Liste selbst bleibt bei den bestehenden zehn Tagen. Weitere Tage kommen als Lektion mit derselben Kennung.
