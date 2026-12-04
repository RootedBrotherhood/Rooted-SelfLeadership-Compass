import { AiSettings, IdentityProfile, EnergyLevel, Language, DailyCheckIn } from '../types';

interface AiAdviceParams {
  aiSettings: AiSettings;
  identity?: IdentityProfile;
  energyLevel?: EnergyLevel;
  presentAndNeeded: string;
  keyStep: string;
  language: Language;
}

/**
 * Erzeugt die transparente Herkunfts-Kennzeichnung (#41) sowie die
 * "Warum dieser Impuls?"-Erklärung (#44) auf Basis der tatsächlich verwendeten
 * heutigen Check-in-Felder (Energie, heutiger Zustand, geplanter Kernschritt).
 * Es werden niemals Name, Werte oder Glaubenssätze behauptet.
 */
export function buildAiImpulseExplanation(
  checkIn: DailyCheckIn | undefined,
  isCloudAi: boolean,
  providerName: string,
  language: Language
): { badgeLabel: string; whyText: string } {
  const cleanProvider =
    providerName && providerName.trim()
      ? providerName.trim()
      : 'OpenRouter / OpenAI';

  const energyRaw = checkIn?.energyLevel;
  const feelingRaw = (checkIn?.presentAndNeeded || checkIn?.feeling || '').trim();
  const keyStepRaw = (checkIn?.keyStep || '').trim();

  if (language === 'en') {
    const badgeLabel = isCloudAi
      ? `AI Impulse (${cleanProvider})`
      : 'Local Compass Impulse (on this device)';
    const energyLabel =
      energyRaw === 'low'
        ? 'Low (3/10)'
        : energyRaw === 'medium'
        ? 'Medium (6/10)'
        : energyRaw === 'high'
        ? 'High (9/10)'
        : 'not specified';
    const feelingLabel = feelingRaw ? `“${feelingRaw.slice(0, 60)}”` : 'not specified';
    const stepLabel = keyStepRaw ? `“${keyStepRaw.slice(0, 60)}”` : 'not specified';
    const whyText = `Why this impulse? Based on: Energy (${energyLabel}), State (${feelingLabel}) and Key Step (${stepLabel}).`;
    return { badgeLabel, whyText };
  }

  if (language === 'lv') {
    const badgeLabel = isCloudAi
      ? `AI impulss (${cleanProvider})`
      : 'Lokāls kompasa impulss (šajā ierīcē)';
    const energyLabel =
      energyRaw === 'low'
        ? 'Zems (3/10)'
        : energyRaw === 'medium'
        ? 'Vidējs (6/10)'
        : energyRaw === 'high'
        ? 'Augsts (9/10)'
        : 'nav norādīts';
    const feelingLabel = feelingRaw ? `„${feelingRaw.slice(0, 60)}“` : 'nav norādīts';
    const stepLabel = keyStepRaw ? `„${keyStepRaw.slice(0, 60)}“` : 'nav norādīts';
    const whyText = `Kāpēc šis impulss? Balstīts uz: Enerģiju (${energyLabel}), Stāvokli (${feelingLabel}) un Galveno soli (${stepLabel}).`;
    return { badgeLabel, whyText };
  }

  const badgeLabel = isCloudAi
    ? `KI-Impuls (${cleanProvider})`
    : 'Lokaler Kompass-Impuls (auf diesem Gerät)';

  const energyLabel =
    energyRaw === 'low'
      ? 'Niedrig (3/10)'
      : energyRaw === 'medium'
      ? 'Mittel (6/10)'
      : energyRaw === 'high'
      ? 'Hoch (9/10)'
      : 'nicht angegeben';
  const feelingLabel = feelingRaw ? `„${feelingRaw.slice(0, 60)}“` : 'nicht angegeben';
  const stepLabel = keyStepRaw ? `„${keyStepRaw.slice(0, 60)}“` : 'nicht angegeben';

  const whyText = `Warum dieser Impuls? Basierend auf: Energie (${energyLabel}), Zustand (${feelingLabel}) und Kernschritt (${stepLabel}).`;

  return { badgeLabel, whyText };
}

export async function fetchPersonalizedAiAdvice({
  aiSettings,
  energyLevel,
  presentAndNeeded,
  keyStep,
  language,
}: AiAdviceParams): Promise<string> {
  const energyLabel =
    energyLevel === 'low'
      ? language === 'de' ? 'Niedrig (sanft & regenerativ)' : language === 'lv' ? 'Zems (maigs)' : 'Low (restorative)'
      : energyLevel === 'medium'
      ? language === 'de' ? 'Mittel (ausgewogen)' : language === 'lv' ? 'Vidējs (līdzsvarots)' : 'Medium (balanced)'
      : energyLevel === 'high'
      ? language === 'de' ? 'Hoch (tatkräftig & voller Power)' : language === 'lv' ? 'Augsts (spēcīgs)' : 'High (energized)'
      : 'Nicht angegeben';

  // Fall 1: Echter API-Call wenn API-Key vorhanden (Datenminimierung #37: Keine Identitäts-, Namens- oder Glaubenssatzdaten!)
  if (aiSettings.apiKey && aiSettings.apiKey.trim().length > 5) {
    try {
      const isCustomOpenRouter = aiSettings.provider === 'openrouter' || aiSettings.apiKey.startsWith('sk-or-');
      const endpoint = isCustomOpenRouter
        ? 'https://openrouter.ai/api/v1/chat/completions'
        : 'https://api.openai.com/v1/chat/completions';

      const model = aiSettings.model || (isCustomOpenRouter ? 'google/gemini-2.0-flash-001' : 'gpt-4o-mini');

      const systemPrompt = `You are the grounded, deeply compassionate Self-Leadership coach inside "Rooted".
Your goal is to guide the user into calm alignment, inner strength, and clarity without overwhelming them.
Language to reply in: ${language === 'de' ? 'German' : language === 'lv' ? 'Latvian' : 'English'}.

Today's State (data-minimized — no personal name or belief profile included):
- Energy (Energie): ${energyLabel}
- Present Feeling & Need Today (heutiger Zustand): ${presentAndNeeded || 'Not specified'}
- Single Key Step planned (geplanter Kernschritt): ${keyStep || 'Not specified'}

Style & Ethics Instructions:
- Give a short, grounded, non-judgmental reflection (2 to 3 sentences maximum).
- Honor their current energy and remind them that this single doable step is enough.
- Core principle: Pause ist kein Scheitern, kein Druck, keine Scham (a pause is never a failure, no pressure, no shame, no guilt, no corporate buzzwords).`;

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${aiSettings.apiKey.trim()}`,
          ...(isCustomOpenRouter ? { 'HTTP-Referer': 'https://rooted.local', 'X-Title': 'Rooted App' } : {}),
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: systemPrompt },
            {
              role: 'user',
              content: `Please give me my grounded guidance for today based only on today's state and key step.`,
            },
          ],
          temperature: 0.7,
          max_tokens: 200,
        }),
      });

      if (!response.ok) {
        const errText = await response.text();
        console.warn('AI API Error:', errText);
        throw new Error(`API Fehler (${response.status})`);
      }

      const json = await response.json();
      const text = json.choices?.[0]?.message?.content?.trim();
      if (text) {
        return text;
      }
    } catch (e) {
      console.error('Fehler beim KI-Aufruf, wechsle auf lokale Weisheit:', e);
      // Fällt weich auf den Offline-Generator zurück
    }
  }

  // Fall 2: Lokale, intelligente Grounding-Synthese auf diesem Gerät (ohne Namen-Pflicht #37)
  if (language === 'de') {
    if (energyLevel === 'low') {
      return `Heute darf es sanft sein. Dein Schritt „${keyStep || 'dein Vorhaben'}“ reicht vollkommen aus – ehre dein Tempo und erlaube dir bewusste Pausen, ohne deinen Wert daran zu messen.`;
    } else if (energyLevel === 'high') {
      return `Nutze diesen kraftvollen Rückenwind gezielt. Halte den Fokus eng auf „${keyStep || 'deinen Kernschritt'}“ und lass dich von der Energie nicht in fünf Richtungen gleichzeitig tragen.`;
    }
    return `Erinnere dich an deine Ausrichtung: Du musst heute nicht alles schaffen, sondern nur treu bei dir bleiben. Bring ruhige Präsenz in „${keyStep || 'deinen heutigen Schritt'}“.`;
  } else if (language === 'lv') {
    if (energyLevel === 'low') {
      return `Šodien atļauj sev būt saudzīgam. Ar soli „${keyStep || 'tavu nodomu'}“ pilnīgi pietiek – cieni savu ritmu un atceries, ka miers ir spēks.`;
    } else if (energyLevel === 'high') {
      return `Izmanto šo spēka vilni apzināti. Saglabā skaidru fokusu uz „${keyStep || 'savu galveno soli'}“ un neizkliedē savu uzmanību.`;
    }
    return `Atceries savu pamatu: tev šodien nav jāpaveic viss, bet gan jāsaglabā iekšējs miers un klātbūtne solī „${keyStep || 'šodienas uzdevumā'}“.`;
  } else {
    // Englisch
    if (energyLevel === 'low') {
      return `Honor your gentle energy today. Your step "${keyStep || 'your focus'}" is more than enough – grant yourself space and rest without attaching your worth to output.`;
    } else if (energyLevel === 'high') {
      return `Harness this vibrant momentum with precision. Direct all that vitality into "${keyStep || 'your key step'}" rather than scattering it across a dozen fronts.`;
    }
    return `Remember your grounded focus: you do not need to conquer everything today. Bring calm presence to "${keyStep || 'your step today'}" and trust the process.`;
  }
}
