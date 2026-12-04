/**
 * Whisper Audio Transcription Helper
 * Unterstützt Groq Whisper (ultra-schnell & extrem günstig) und OpenAI Whisper
 */

export function hasWhisperConsent(provider: 'groq' | 'openai' = 'groq'): boolean {
  try {
    return localStorage.getItem(`rooted_whisper_consent_${provider}`) === 'true';
  } catch {
    return false;
  }
}

export function setWhisperConsent(provider: 'groq' | 'openai' = 'groq', consented = true): void {
  try {
    if (consented) {
      localStorage.setItem(`rooted_whisper_consent_${provider}`, 'true');
    } else {
      localStorage.removeItem(`rooted_whisper_consent_${provider}`);
    }
  } catch {
    // Ignore storage errors
  }
}

interface TranscribeAudioParams {
  audioBlob: Blob;
  apiKey: string;
  provider?: 'groq' | 'openai';
  language?: string;
}

export async function transcribeAudioWithWhisper({
  audioBlob,
  apiKey,
  provider = 'groq',
  language = 'de',
}: TranscribeAudioParams): Promise<string> {
  if (!apiKey || !apiKey.trim()) {
    throw new Error('Kein Whisper API-Key konfiguriert.');
  }

  const endpoint =
    provider === 'groq'
      ? 'https://api.groq.com/openai/v1/audio/transcriptions'
      : 'https://api.openai.com/v1/audio/transcriptions';

  const model = provider === 'groq' ? 'whisper-large-v3-turbo' : 'whisper-1';

  const formData = new FormData();
  formData.append('file', audioBlob, 'audio.webm');
  formData.append('model', model);
  formData.append('language', language === 'de' ? 'de' : language === 'lv' ? 'lv' : 'en');
  formData.append('response_format', 'json');

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey.trim()}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('Whisper API Error:', response.status, errorText);
    throw new Error(`Whisper Transkription fehlgeschlagen (${response.status})`);
  }

  const data = await response.json();
  return (data.text || '').trim();
}
