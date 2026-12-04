# 🌿 Ethik-Leitsätze (Rooted)

> **Die 6 verbindlichen ethischen Leitplanken für Daten, KI-Impulse und menschliche Selbstführung in Rooted — gemäß GitHub Issues #45 & #48.**
>
> *Diese Leitsätze sind sowohl in diesem Dokument als auch direkt in der App (im Einstellungen- & Transparenz-Modal unter „Unsere 6 Ethik-Leitsätze“ in Deutsch, Englisch und Lettisch) für jedes Mitglied einsehbar.*

---

## Unser Grundverständnis

Rooted ist ein geschützter Raum für innere Ausrichtung, Klarheit und verlässliche Selbstführung (Self-Leadership). Technik und künstliche Intelligenz dürfen den Menschen niemals bewerten, beschämen oder bevormunden. Sie dienen ausschließlich als ruhiges Werkzeug in der Hand des Mitglieds.

---

## Die 6 Ethik-Leitsätze im Wortlaut

### 1. Offenheit über Speicher & KI
> **Wir sagen klar, wann Daten auf deinem Gerät bleiben, wann sie in der EU (Frankfurt) synchronisiert werden und wann ein KI-Anbieter beteiligt ist.**

- **Was das konkret bedeutet:** Ohne Anmeldung verbleiben alle Einträge lokal im Browser deines Geräts. Mit Anmeldung synchronisieren wir deinen Stand ausschließlich zum Zweck des Gerätewechsels auf einen europäischen Supabase-Server (`eu-central-1`, Frankfurt am Main). Externe KI- oder Sprachdienste werden nur angesprochen, wenn du deinen eigenen API-Schlüssel hinterlegst und aktiv zustimmst.

---

### 2. Zweckbindung ohne eigenes Modelltraining
> **Deine Reflexionen dienen ausschließlich deinem eigenen Kompass. Rooted nutzt sie nicht für eigenes KI-Training oder fremde Zwecke (kein Function Creep).**

- **Was das konkret bedeutet:** Deine Check-ins, Ziele und Gedanken gehören dir. Rooted betreibt kein eigenes Training von Sprachmodellen mit Mitgliederdaten, erstellt keine Verhaltensprofile und gibt keine Daten zu Werbe-, Forschungs- oder Analysezwecken weiter. Auch bei der Nutzung externer API-Schnittstellen achten wir auf strikte Datenminimierung und dokumentieren die Trainings-Ausschluss-Richtlinien der Anbieter (siehe [`DATENFLUSS_UND_ANBIETERLISTE.md`](./DATENFLUSS_UND_ANBIETERLISTE.md)).

---

### 3. Erklärbare Impulse
> **Jeder Impuls zeigt transparent die 2 bis 3 Angaben (z. B. Energie, Zustand, Kernschritt), auf denen er beruht.**

- **Was das konkret bedeutet:** KI-Impulse in Rooted sind keine undurchsichtige „Blackbox“. Direkt am Impuls kannst du über den Hinweis *„Warum dieser Impuls?“* jederzeit aufklappen, welche konkreten Angaben aus deinem heutigen Check-in (Energie-Level, aktueller Zustand, geplanter Kernschritt) in den Entwurf eingeflossen sind.

---

### 4. Menschliche Souveränität
> **Du entscheidest. Jeder Impuls ist ein freiwilliger Vorschlag, den du annehmen, anpassen oder mit einem Klick („Passt nicht“) verwerfen kannst.**

- **Was das konkret bedeutet:** Eine KI kennt dein Leben nicht besser als du selbst. Deshalb ist jeder Impuls ausdrücklich als **Entwurf** gekennzeichnet. Wenn ein Impuls heute nicht schwingt oder am Kern vorbeigeht, verwirfst du ihn mit einem einzigen Klick auf *„Passt nicht“* — ohne Rechtfertigung und ohne Nachteil.

---

### 5. Würde ohne Verlustmechanik
> **Ein stiller Tag oder eine Pause ist kein Scheitern. Es gibt keine Straf-Streaks, keinen Punkteabzug und keine Ranglisten.**

- **Was das konkret bedeutet:** Viele Apps binden Nutzer über Schuldgefühle, ablaufende Flammen-Symbole („Streak verloren!“) oder sozialen Vergleich. Rooted verzichtet bewusst auf jede Form von Defizit-Gamification. Eine Pause ist eine Beobachtung oder eine notwendige Regeneration — niemals ein Verlust. Entscheidend ist immer die freundliche Rückkehr zum nächsten kleinen Schritt.

---

### 6. Verantwortung & Korrektur
> **Wir übernehmen Verantwortung für unpassende Impulse und halten einen klaren Melde- und Verbesserungsweg bereit.**

- **Was das konkret bedeutet:** Sollte ein generierter Impuls jemals unpassend, drängend oder fehlerhaft wirken, tragen wir als Entwickler und Verein die Verantwortung dafür, unsere System-Prompts und Schutzfilter nachzuschärfen. Direkt in der App sowie über unser Repository steht ein klarer Feedback- und Meldeweg bereit, und Änderungen werden gegen unseren [`KI_BIAS_TESTKATALOG.md`](./KI_BIAS_TESTKATALOG.md) geprüft.

---

## Dreisprachige Referenz (`DE` / `EN` / `LV` in der App)

Damit alle Mitglieder die Leitsätze in ihrer gewählten App-Sprache lesen können, sind sie im Code (`src/components/SettingsModal.tsx`) dreisprachig verankert:

| Nr. | Deutsch (`DE`) | English (`EN`) | Latviešu (`LV`) |
| :---: | :--- | :--- | :--- |
| **1** | **Offenheit über Speicher & KI** | **Openness about Storage & AI** | **Atklātība par datu glabāšanu un AI** |
| **2** | **Zweckbindung ohne eigenes Modelltraining** | **Purpose Limitation & No Model Training** | **Mērķa ierobežojums bez modeļu apmācības** |
| **3** | **Erklärbare Impulse** | **Explainable Impulses** | **Izskaidrojami impulsi** |
| **4** | **Menschliche Souveränität** | **Human Sovereignty** | **Cilvēka suverenitāte** |
| **5** | **Würde ohne Verlustmechanik** | **Dignity without Loss Mechanics** | **Cieņa bez zaudējumu mehānikas** |
| **6** | **Verantwortung & Korrektur** | **Accountability & Correction** | **Atbildība un korekcija** |

---

## 🔗 Weiterführende Dokumente

- [`DATENFLUSS_UND_ANBIETERLISTE.md`](./DATENFLUSS_UND_ANBIETERLISTE.md) — Datenflüsse, Server-Regionen & AVV/DPF-Status (Issues #40 & #48)
- [`KI_RISIKOKLASSEN_EU_AI_ACT.md`](./KI_RISIKOKLASSEN_EU_AI_ACT.md) — Einordnung der KI-Funktionen nach EU AI Act (Issue #42)
- [`KI_BIAS_TESTKATALOG.md`](./KI_BIAS_TESTKATALOG.md) — Synthetischer Testkatalog für faire & würdevolle Impulse (Issue #43)
- [`KI_RICHTLINIE.md`](./KI_RICHTLINIE.md) — Interne Richtlinie für den Einsatz von KI & Bots (Issue #46)
