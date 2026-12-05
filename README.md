# 🌱 Rooted — Self-Leadership Compass (Game of Life)

> **A calm, grounded self-leadership companion.**  
> Designed to align vision, identity, commitments, and daily action without the overwhelm, guilt, or maintenance overhead of conventional productivity apps. You sign in with Google or an email link; then your entries sync.

[![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

---

## 📖 The Core Philosophy

Rooted was born from a real-world creator challenge: having immense vision and creative depth (writing a book, building a YouTube channel, leading a men's community, exploring technology), but getting caught in daily context-switching, task overload, and the guilt of unfinished to-do lists.

Rooted is not another task manager. It is a **Self-Leadership Compass** grounded in seven interconnected movements:

$$\text{Vision} \longrightarrow \text{Identity} \longrightarrow \text{Goal} \longrightarrow \text{Commitment} \longrightarrow \text{Action} \longrightarrow \text{Reflection} \longrightarrow \text{Return}$$

> 📚 **Ausführliche Dokumentation:**
> - [🌱 Selbstführungs-Kompass & Philosophie](docs/SELF_LEADERSHIP_KOMPASS.md) — Detaillierte Darstellung der 7 Bewegungen, 4 Ankerfragen, Baum-Metapher und Trennung der beiden Business-Stränge (AI-Creatives vs. Rooted Ecosystem).
> - [🏛️ Architektur & Datenfluss](docs/ARCHITEKTUR_UND_DATENFLUSS.md) — Speicher auf dem Gerät, Synchronisation nach der Anmeldung (Supabase, EU Frankfurt), Kalender-Export & Vercel Hosting.

### The 4 Daily Anchor Questions

Every morning, Rooted helps answer four fundamental questions in under 2 minutes:

1. **WHY?** — Why am I doing this? What is deeply meaningful to me? *(Vision Anchor)*
2. **WHO AM I?** — What identity, values, and energy do I choose to embody today? *(Identity & Core Values)*
3. **WHERE AM I GOING?** — What direction matters now? *(Living Goals & Commitments)*
4. **WHAT TODAY?** — What are my non-negotiables, and what is the **single concrete next action**? *(Presence & Step)*

### Principles & Non-Negotiables

* **Two Complementary Modes:**
  * **Minimalistic Mode (Default):** A distraction-free daily view. One vision anchor, today's core priorities, one concrete next step, and gentle evening reflection.
  * **Full Dashboard:** A spacious landscape for exploring the vision board, identity statements, active goals, habits, timeline, and growth statistics.
* **No Toxic Streaks:** Pauses are human. Missing days does not trigger red failure warnings or broken streak shaming. The system welcomes you back with a gentle *Return*.
* **Recording $\neq$ Publishing:** Actions with distinct creative friction (e.g. recording a video vs. editing/publishing it) are strictly decoupled.
* **Mini-Versions for Hard Days:** Low energy is honored, not punished. Choosing a defined "Mini-Version" (e.g. a 2-minute voice reflection, 1 sentence written, 5 minutes of breathing) is a conscious choice, logged honestly without fake full completion.
* **Self-Care is Foundation, Not a Reward:** Time for oneself is an intentional priority, not something that must be earned only after exhaustion.
* **Where your entries live:** You sign in with Google or with a link by email. After that, the app state syncs with Supabase in the EU (Frankfurt) so it is available on your other devices. The sync includes habits, goals, check-ins, reflections, commitments, vision and identity, the reset, and notes. AI and Whisper API keys, the Supabase anon key, and AI consent stay on this device and are removed before sync. “Send me updates by email” is its own checkbox, off by default, stored separately, and never taken from the login email. The impulse and the coach go to OpenRouter or OpenAI; Whisper goes to Groq or OpenAI. Without a key, the impulse stays on the device, and voice input can use the browser’s Web Speech API. Chapter audiobook files are loaded separately from Supabase Storage. There is no in-app analytics or ad tracking. A JSON backup can be downloaded and restored from Settings. “Reset everything” clears the copy on this device only. Settings can delete the server copy; account deletion requires the configured Supabase function. Signing out stops further sync but leaves the copy already stored on the server.

---

## ✨ Features & Status Quo

### 1. Minimalistic Mode (Daily Cockpit)
* **Visual Anchor:** Displays your chosen daily image and core identity statement.
* **Core Values Pills:** Real-time reminder of values (*Authentizität, Mut, Präsenz, Freiheit, Schöpferkraft*).
* **Current Core Priorities:**
  * 📖 **Book:** Working on manuscript & core philosophy.
  * 🎥 **YouTube:** Decoupled *Record* vs. *Publish* tracking.
  * 🤝 **Brotherhood & Men:** Real presence, connection, and conversation.
  * 🌿 **Time for Myself:** Intentional space for grounding and rest.
* **Single Next Action:** Focus on exactly **one** actionable next step with checkbox, inline editing, and **Whisper Voice-to-Text** (dictate your next step hands-free).
* **Evening Reflection & Return:** Expandable 3-question short review:
  * *Was hat heute geholfen?* (What supported me today?)
  * *Was habe ich beobachtet?* (What did I observe?)
  * *Was darf morgen einfacher sein?* (What may be simpler tomorrow?)
* **1-Click Notion Export:** Instantly copies clean Markdown of the day's check-in, actions, and reflections to the clipboard for painless pasting into Notion.
* **Built-in Focus Timer:** Calm modal timer for deep work intervals.
* **Date Navigator:** Quickly jump between yesterday, today, and tomorrow.

### 2. Full Dashboard & Living Systems
* **Vision & Identity Board:** Upload personal images, assign values, and select any image as the active *Daily Anchor*.
* **Goals & Direction:** Define life areas with reasons *why* they matter and connect them to daily actions.
* **Habits & Routines:** Daily and weekly habits without punitive mechanics.
* **Visual Tree Metaphor:** An organic tree with growing roots that deepens based on days of mindful presence, never resetting on skipped days.
* **Timeline & Flexible Tasks:** Day schedule distinguishing scheduled time blocks from flexible to-dos.
* **Backup & storage:** JSON export and import of the app state, with a confirmation before overwrite. “Reset everything” clears this device only. Settings can delete the Supabase copy; account deletion requires the configured Supabase function. Signing out stops further sync.

---

## 🛠 Tech Stack & Architecture

* **Frontend:** [React 18](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
* **Build Tool:** [Vite 6](https://vitejs.dev/) with hot module replacement (HMR)
* **Styling:** [Tailwind CSS 3](https://tailwindcss.com/) with custom earth/forest palettes (`emerald`, `stone`, `amber`)
* **Icons:** [Lucide React](https://lucide.dev/)
* **Audio & Speech-to-Text:** Client-side Web Audio API + OpenAI Whisper API integration
* **Calendar:** Offline `.ics` file generator
* **Storage:** The app state is written to `localStorage` (`src/utils/storage.ts`). After sign-in it is also upserted to the Supabase table `rooted_sync`. Chapter audio is fetched from Supabase Storage. JSON backup and restore live in Settings.

### Project Directory Structure

```text
rooted/
├── public/                 # Static assets, icons, manifest
│   ├── icon.svg
│   ├── manifest.json
│   └── sw.js              # Cache cleanup & service worker uninstaller
├── src/
│   ├── components/        # UI Views & modular cards
│   │   ├── MinimalisticModeView.tsx  # Daily focused cockpit
│   │   ├── CommitmentsView.tsx       # Priorities & mini-versions
│   │   ├── VisionBoardView.tsx       # Vision images & anchor picker
│   │   ├── GoalsView.tsx             # Goals & connecting next steps
│   │   ├── TimelineView.tsx          # Chronological schedule & flex tasks
│   │   ├── TreeIdentityView.tsx      # Living tree visualization & values
│   │   ├── DailyCheckInCard.tsx      # Morning energy & focus modal
│   │   ├── DailyReviewCard.tsx       # Evening reflection modal
│   │   ├── FocusTimerModal.tsx       # Deep work interval timer
│   │   ├── VoiceInputButton.tsx      # Whisper speech-to-text button
│   │   └── SettingsBackupView.tsx    # JSON import/export & API keys
│   ├── types/
│   │   └── index.ts                  # Comprehensive TypeScript models
│   ├── utils/
│   │   ├── storage.ts                # LocalStorage engine & default seeds
│   │   ├── notionExport.ts           # Markdown generator for Notion
│   │   ├── whisper.ts                # Audio recording & STT client
│   │   ├── ics.ts                    # Offline calendar export (.ics)
│   │   └── ai.ts                     # AI companion interface (OpenAI / OpenRouter)
│   ├── App.tsx                       # State orchestration & mode switcher
│   ├── main.tsx                      # Root mount & SW hygiene
│   └── index.css                     # Tailwind & custom scrollbars
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

---

## 🚀 Quick Start

### Prerequisites
* [Node.js](https://nodejs.org/) (v18+ recommended)
* `npm` or `pnpm`

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/Mamo1717/Rooted-SelfLeadership-Compass.git
cd Rooted-SelfLeadership-Compass

# 2. Install dependencies
npm install

# 3. Start local development server
npm run dev
```

The app will be available at:
* **Local:** `http://localhost:5174/` (or `http://localhost:5173/`)
* **Network:** reachable from mobile devices on the same Wi-Fi.

### Build for Production

```bash
npm run build
npm run preview
```

---

## 🗺 Roadmap & Future Vision

Rooted is actively evolving. The following phases outline upcoming explorations:

### Phase 1: Personal 7-Day Testing & Feedback Loop *(Current)*
- [x] Streamlined Minimalistic Mode
- [x] Decoupled YouTube recording vs. publishing
- [x] 4 core priorities with first-class mini-versions
- [x] Whisper speech-to-text for next step capture
- [x] 1-Click Notion Markdown export
- [x] Full local backup & restore

### Phase 2: Notion Two-Way Sync (Optional)
- [ ] Connect directly with Notion Databases via official Notion API.
- [ ] Bi-directional sync of daily reflections and commitments.
- [ ] Keep using the copy on the device when the server cannot be reached.

### Phase 3: Context-Aware AI Sparring Partner ("Board of Mentors")
- [ ] Grounded AI companion utilizing the user's own identity anchors and core values.
- [ ] Sparring modes for decision clarity, emotional grounding, and creative writing.
- [ ] Persona support (e.g. Archetypes, Mentors, Stoic perspective).

### Phase 4: Author & Creative Flow Tracker
- [ ] Book manuscript progress tracking (chapters, themes, flow states).
- [ ] Content pipeline linking YouTube ideas $\to$ Book thoughts $\to$ Brotherhood discussions.

### Phase 5: Community Ecosystem (Rooted Brotherhood)
- [ ] Exportable self-leadership templates for men in the community.
- [ ] Shared challenges without social media comparison noise.

---

## 🤝 Contributing

Contributions, feedback, and ideas are warmly welcome!

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/MindfulFeature`)
3. Commit your Changes (`git commit -m 'feat: Add mindful reflection prompt'`)
4. Push to the Branch (`git push origin feature/MindfulFeature`)
5. Open a Pull Request

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

*“Between stimulus and response there is a space. In that space is our power to choose our response. In our response lies our growth and our freedom.”* — Viktor E. Frankl
