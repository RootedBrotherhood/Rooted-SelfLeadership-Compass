import { AiSettings, IdentityProfile, EnergyLevel, Language } from '../types';

interface AiAdviceParams {
  aiSettings: AiSettings;
  identity: IdentityProfile;
  energyLevel?: EnergyLevel;
  presentAndNeeded: string;
  keyStep: string;
  language: Language;
}

export async function fetchPersonalizedAiAdvice({
  aiSettings,
  identity,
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

  // Fall 1: Echter API-Call wenn API-Key vorhanden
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

User Profile:
- Name: ${identity.name || 'Friend'}
- Core Values: ${identity.values.join(', ') || 'Clarity, Presence'}
- Target Identity (Who they are becoming): ${identity.targetIdentity || 'Living with calm confidence'}
- Empowering Beliefs: ${identity.empoweringBeliefs || 'I move forward one true step at a time'}
- Old Patterns being shed: ${identity.limitingBeliefs || 'None stated'}

Today's State:
- Energy: ${energyLabel}
- Present & Needed: ${presentAndNeeded || 'Not specified'}
- Single Key Step planned: ${keyStep || 'Not specified'}

Instructions:
Give a short, powerful, grounding reflection (2 to 3 sentences maximum).
Anchor them in their target identity, honor their energy, and remind them that this single step is enough.
No corporate buzzwords, no guilt, no pressure.`;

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
              content: `Please give me my personalized grounding guidance for today.`,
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

  // Fall 2: Lokale, intelligente Grounding-Synthese basierend auf Identität & Energie
  const name = identity.name ? `${identity.name}, ` : '';
  
  if (language === 'de') {
    if (energyLevel === 'low') {
      return `${name}heute darf es sanft sein. Dein Schritt „${keyStep || 'dein Vorhaben'}“ reicht vollkommen aus – ehre dein Tempo und erlaube dir bewusste Pausen, ohne deinen Wert daran zu messen.`;
    } else if (energyLevel === 'high') {
      return `${name}nutze diesen kraftvollen Rückenwind gezielt. Halte den Fokus eng auf „${keyStep || 'deinen Kernschritt'}“ und lass dich von der Energie nicht in fünf Richtungen gleichzeitig tragen.`;
    }
    return `${name}erinnere dich an deine Ausrichtung: Du musst heute nicht alles schaffen, sondern nur treu zu dir bleiben. Bring ruhige Präsenz in „${keyStep || 'deinen heutigen Schritt'}“.`;
  } else if (language === 'lv') {
    if (energyLevel === 'low') {
      return `${name}šodien atļauj sev būt saudzīgam. Ar soli „${keyStep || 'tavu nodomu'}“ pilnīgi pietiek – cieni savu ritmu un atceries, ka miers ir spēks.`;
    } else if (energyLevel === 'high') {
      return `${name}izmanto šo spēka vilni apzināti. Saglabā skaidru fokusu uz „${keyStep || 'savu galveno soli'}“ un neizkliedē savu uzmanību.`;
    }
    return `${name}atceries savu pamatu: tev šodien nav jāpaveic viss, bet gan jāsaglabā iekšējs miers un klātbūtne solī „${keyStep || 'šodienas uzdevumā'}“.`;
  } else {
    // Englisch
    if (energyLevel === 'low') {
      return `${name}honor your gentle energy today. Your step "${keyStep || 'your focus'}" is more than enough – grant yourself space and rest without attaching your worth to output.`;
    } else if (energyLevel === 'high') {
      return `${name}harness this vibrant momentum with precision. Direct all that vitality into "${keyStep || 'your key step'}" rather than scattering it across a dozen fronts.`;
    }
    return `${name}remember who you are stepping into: you do not need to conquer everything today. Bring calm presence to "${keyStep || 'your step today'}" and trust the process.`;
  }
}
