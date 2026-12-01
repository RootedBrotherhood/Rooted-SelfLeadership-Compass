/**
 * ElevenLabs Audio Integration Service
 * Text-to-Speech & Voice Cloning client for Rooted Audiobook chapters
 */

export interface ElevenLabsVoiceSettings {
  stability: number; // 0.0 - 1.0 (default: 0.5)
  similarity_boost: number; // 0.0 - 1.0 (default: 0.75)
  style?: number; // 0.0 - 1.0 (default: 0.0)
  use_speaker_boost?: boolean; // default: true
}

export interface GenerateSpeechOptions {
  text: string;
  voiceId?: string;
  apiKey?: string;
  modelId?: string;
  voiceSettings?: ElevenLabsVoiceSettings;
}

export interface ElevenLabsVoice {
  voice_id: string;
  name: string;
  category?: string;
  labels?: Record<string, string>;
  preview_url?: string;
}

const ELEVENLABS_STORAGE_KEY = 'rooted_elevenlabs_key';
const ELEVENLABS_VOICE_STORAGE_KEY = 'rooted_elevenlabs_voice_id';

// Default Adam / Markus deep narrative voice or Lasse custom clone voice placeholder
export const DEFAULT_ROOTED_VOICE_ID = 'pNInz6obpgDQGcFmaJgB'; // ElevenLabs narrative standard (Adam)
export const DEFAULT_MODEL_ID = 'eleven_multilingual_v2';

export const getStoredElevenLabsKey = (): string => {
  return localStorage.getItem(ELEVENLABS_STORAGE_KEY) || '';
};

export const setStoredElevenLabsKey = (key: string): void => {
  if (key) {
    localStorage.setItem(ELEVENLABS_STORAGE_KEY, key.trim());
  } else {
    localStorage.removeItem(ELEVENLABS_STORAGE_KEY);
  }
};

export const getStoredElevenLabsVoiceId = (): string => {
  return localStorage.getItem(ELEVENLABS_VOICE_STORAGE_KEY) || DEFAULT_ROOTED_VOICE_ID;
};

export const setStoredElevenLabsVoiceId = (voiceId: string): void => {
  if (voiceId) {
    localStorage.setItem(ELEVENLABS_VOICE_STORAGE_KEY, voiceId.trim());
  } else {
    localStorage.removeItem(ELEVENLABS_VOICE_STORAGE_KEY);
  }
};

/**
 * Fetch available voices from ElevenLabs account
 */
export async function fetchVoices(apiKey?: string): Promise<ElevenLabsVoice[]> {
  const key = apiKey || getStoredElevenLabsKey();
  if (!key) {
    return [
      {
        voice_id: DEFAULT_ROOTED_VOICE_ID,
        name: 'Adam (Narrative Standard / Warm Baritone)',
        category: 'premade',
      },
      {
        voice_id: 'ErXwobaYiN019PkySvjV',
        name: 'Antoni (Calm Grounded)',
        category: 'premade',
      },
      {
        voice_id: 'rooted-voice-clone',
        name: 'Lasse Rooted (Custom Clone)',
        category: 'cloned',
      },
    ];
  }

  try {
    const res = await fetch('https://api.elevenlabs.io/v1/voices', {
      headers: {
        'xi-api-key': key,
      },
    });

    if (!res.ok) {
      throw new Error(`ElevenLabs error: ${res.statusText} (${res.status})`);
    }

    const data = await res.json();
    return data.voices || [];
  } catch (err) {
    console.warn('Failed to fetch ElevenLabs voices, falling back to defaults:', err);
    return [
      {
        voice_id: DEFAULT_ROOTED_VOICE_ID,
        name: 'Adam (Narrative Standard / Warm Baritone)',
        category: 'premade',
      },
    ];
  }
}

/**
 * Generates speech audio for a text string using ElevenLabs Text-to-Speech API
 */
export async function generateSpeech({
  text,
  voiceId,
  apiKey,
  modelId = DEFAULT_MODEL_ID,
  voiceSettings,
}: GenerateSpeechOptions): Promise<{ audioBlob: Blob; audioUrl: string }> {
  const key = apiKey || getStoredElevenLabsKey();
  const selectedVoiceId = voiceId || getStoredElevenLabsVoiceId();

  if (!key) {
    throw new Error('ElevenLabs API Key is required. Please set it in Book Reader Settings.');
  }

  const cleanText = text
    .replace(/#+\s+/g, '') // remove markdown headings
    .replace(/\*\*/g, '') // remove bold
    .replace(/>\s+/g, '') // remove blockquotes
    .slice(0, 4900); // respect character limit for single payload

  const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${selectedVoiceId}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'xi-api-key': key,
    },
    body: JSON.stringify({
      text: cleanText,
      model_id: modelId,
      voice_settings: voiceSettings || {
        stability: 0.5,
        similarity_boost: 0.75,
        style: 0.1,
        use_speaker_boost: true,
      },
    }),
  });

  if (!response.ok) {
    let errorDetail = response.statusText;
    try {
      const errorJson = await response.json();
      if (errorJson.detail?.message) {
        errorDetail = errorJson.detail.message;
      }
    } catch {
      // ignore json parse error
    }
    throw new Error(`ElevenLabs API generation failed (${response.status}): ${errorDetail}`);
  }

  const audioBlob = await response.blob();
  const audioUrl = URL.createObjectURL(audioBlob);
  return { audioBlob, audioUrl };
}

/**
 * Browser Web Speech API fallback synthesizer for offline or zero-API-key preview
 */
export class WebSpeechNarrator {
  private utterance: SpeechSynthesisUtterance | null = null;
  private isSpeaking = false;

  speak(
    text: string,
    onProgress?: (charIndex: number) => void,
    onEnd?: () => void,
    rate = 1.0
  ): boolean {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return false;
    }

    this.stop();

    const cleanText = text
      .replace(/#+\s+/g, '')
      .replace(/\*\*/g, '')
      .replace(/>\s+/g, '')
      .replace(/---/g, '');

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = 'de-DE';
    utterance.rate = rate;

    // Pick a natural German voice if available
    const voices = window.speechSynthesis.getVoices();
    const deVoice =
      voices.find((v) => v.lang.startsWith('de') && (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Anna') || v.name.includes('Markus'))) ||
      voices.find((v) => v.lang.startsWith('de'));

    if (deVoice) {
      utterance.voice = deVoice;
    }

    utterance.onboundary = (event) => {
      if (onProgress && event.charIndex !== undefined) {
        onProgress(event.charIndex);
      }
    };

    utterance.onend = () => {
      this.isSpeaking = false;
      if (onEnd) onEnd();
    };

    utterance.onerror = () => {
      this.isSpeaking = false;
    };

    this.utterance = utterance;
    this.isSpeaking = true;
    window.speechSynthesis.speak(utterance);
    return true;
  }

  pause(): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.pause();
    }
  }

  resume(): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.resume();
    }
  }

  stop(): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      this.isSpeaking = false;
      this.utterance = null;
    }
  }

  get speaking(): boolean {
    return this.isSpeaking;
  }

  get currentUtterance(): SpeechSynthesisUtterance | null {
    return this.utterance;
  }
}
