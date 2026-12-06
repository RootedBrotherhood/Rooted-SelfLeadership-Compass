# Design-Tokens

| Stufe | Größe / Zeilenhöhe | Schrift | Gewicht | Laufweite |
| --- | --- | --- | --- | --- |
| `t-title-xl` | 30 / 36 px | Source Serif 4 | 400 | −0,015em |
| `t-title` | 24 / 32 px | Source Serif 4 | 400 | −0,015em |
| `t-body-l` | 18 / 28 px | Inter | 400 | normal |
| `t-body` | 16 / 24 px | Inter | 400 | normal |
| `t-label` | 14 / 20 px | Inter | 500 | normal |
| `t-meta` | 13 / 18 px | Inter | 400 | normal, `--text-muted` |

Abstände folgen einem 4px-Raster, Radien den Stufen 8, 16 und 24 px.
Touchflächen sind mindestens 44 × 44 px groß.

Leitbild ist der Onboarding-Screen „Wie dürfen wir dich nennen?“: eine Frage, eine Linie als Eingabe.

Überschriften in Source Serif 4 nur groß und im Normalgewicht. Kleine Überschriften und Fließtext in Inter. `font-bold` und `font-semibold` werden auf Gewicht 500 abgebildet, damit der Browser kein künstliches Fett erzeugt.

Keine neuen `font-bold`, `font-semibold`, `uppercase`, `tracking-wide`,
`tracking-wider`, `tracking-widest`, Texte mit 9–11 px oder Hex-Farbklassen
für Hintergrund, Text, Rahmen oder Ring. Keine `rounded-full`-Pillen mit
`px-1`, `px-1.5`, `px-2` oder `px-2.5`, keine `font-serif`-Klassen mit
`text-xs`, `text-sm`, `text-base` oder `text-lg` in derselben Klasse.
Der Design-Regeltest verhindert Erhöhungen gegenüber der Baseline; bei
gesunkenen Werten `npm run design:baseline` ausführen und die Senkung prüfen.
