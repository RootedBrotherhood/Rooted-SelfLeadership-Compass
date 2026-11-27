import { RootedState } from '../types';

/**
 * Erstellt eine formatierte Markdown-Vorlage für Notion,
 * inklusive Callouts, Checkboxen und gegliederten Abschnitten.
 */
export function generateNotionDailyExport(state: RootedState, date: string): string {
  const checkIn = state.checkIns[date];
  const review = state.reviews[date];
  const items = state.items.filter((item) => item.date === date);
  const habits = state.habits;

  const energyMap: Record<string, string> = {
    low: '🟢 Niedrig — Sanfter Tag, Regeneration & Fokus auf das Wesentliche',
    medium: '🟡 Ausgeglichen — Gute, stetige Energie für machbare Schritte',
    high: '🔥 Kraftvoll — Hohe Vitalität für anspruchsvolle Aufgaben',
  };

  const energyText = checkIn?.energyLevel ? energyMap[checkIn.energyLevel] : 'Nicht erfasst';

  const timedItems = items.filter((i) => i.startTime);
  const untimedItems = items.filter((i) => !i.startTime);

  let md = `# 🌿 Rooted — Tagesausrichtung (${date})\n\n`;

  // Callout Box für Notion: Key Step & Energie
  if (checkIn?.keyStep) {
    md += `> 🎯 **Heutiger Kernschritt (Key Focus):** ${checkIn.keyStep}\n`;
  }
  md += `> ⚡ **Energielevel:** ${energyText}\n\n`;

  // 1. Morgen-Check-in
  md += `## 🌅 1. Morgen-Check-in\n\n`;
  if (checkIn?.presentAndNeeded) {
    md += `**Was ist gerade präsent und was brauche ich heute?**\n`;
    md += `${checkIn.presentAndNeeded}\n\n`;
  } else {
    md += `_Noch kein Morgen-Check-in für diesen Tag ausgefüllt._\n\n`;
  }

  // 2. Timeline & Aufgaben
  md += `## 📋 2. Termine & Aufgaben\n\n`;
  if (items.length === 0) {
    md += `_Keine Einträge für heute geplant._\n\n`;
  } else {
    if (timedItems.length > 0) {
      md += `### ⏰ Feste Termine\n`;
      timedItems
        .sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''))
        .forEach((item) => {
          const checked = item.isCompleted ? 'x' : ' ';
          const time = item.endTime ? `${item.startTime} - ${item.endTime}` : item.startTime;
          md += `- [${checked}] **${time}** ${item.title}${item.notes ? ` _(${item.notes})_` : ''}\n`;
        });
      md += `\n`;
    }

    if (untimedItems.length > 0) {
      md += `### 📌 Aufgaben ohne Uhrzeit\n`;
      untimedItems.forEach((item) => {
        const checked = item.isCompleted ? 'x' : ' ';
        md += `- [${checked}] ${item.title}${item.notes ? ` _(${item.notes})_` : ''}\n`;
      });
      md += `\n`;
    }
  }

  // 3. Wurzel-Rituale & Routinen
  if (habits.length > 0) {
    md += `## 🌱 3. Rituale & Routinen\n\n`;

    const personal = habits.filter((h) => h.routineType === 'personal' || !h.routineType);
    const business = habits.filter((h) => h.routineType === 'business');
    const abstinence = habits.filter((h) => h.routineType === 'abstinence');

    if (personal.length > 0) {
      md += `**Persönliche Anker & Self-Care:**\n`;
      personal.forEach((h) => {
        const checked = h.completedDates.includes(date) ? 'x' : ' ';
        md += `- [${checked}] ${h.title}${h.description ? ` _(${h.description})_` : ''}\n`;
      });
      md += `\n`;
    }

    if (business.length > 0) {
      md += `**Business- & Wachstums-Routinen:**\n`;
      business.forEach((h) => {
        const checked = h.completedDates.includes(date) ? 'x' : ' ';
        md += `- [${checked}] ${h.title}${h.description ? ` _(${h.description})_` : ''}\n`;
      });
      md += `\n`;
    }

    if (abstinence.length > 0) {
      md += `**🕊️ Klarheits-Tracker (Abstinenz & Freisein):**\n`;
      abstinence.forEach((h) => {
        const start = h.abstinenceStartDate || date;
        const days = Math.max(
          1,
          Math.floor((new Date(date).getTime() - new Date(start).getTime()) / (1000 * 60 * 60 * 24)) + 1
        );
        md += `- ✨ **${h.title}**: ${days} Tage in Klarheit${h.reasonWhy ? ` _(Wofür: ${h.reasonWhy})_` : ''}\n`;
      });
      md += `\n`;
    }
  }

  // 4. Abend-Rückblick
  md += `## 🌙 4. Abend-Rückblick\n\n`;
  if (review && (review.whatHelped || review.whatObserved || review.whatCouldBeEasier)) {
    if (review.whatHelped) {
      md += `**Was hat heute geholfen?**\n${review.whatHelped}\n\n`;
    }
    if (review.whatObserved) {
      md += `**Was habe ich beobachtet?**\n${review.whatObserved}\n\n`;
    }
    if (review.whatCouldBeEasier) {
      md += `**Was darf morgen einfacher sein?**\n${review.whatCouldBeEasier}\n\n`;
    }
  } else {
    md += `_Noch kein Abend-Rückblick für diesen Tag eingetragen._\n\n`;
  }

  md += `---\n*Exportiert aus Rooted am ${new Date().toLocaleDateString('de-DE')}*\n`;

  return md;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    // Fallback für ältere Browser
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.opacity = '0';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    const success = document.execCommand('copy');
    document.body.removeChild(textArea);
    return success;
  } catch (err) {
    console.error('Kopieren fehlgeschlagen:', err);
    return false;
  }
}
