/**
 * OpenAI Text-to-Speech (TTS) Service
 * Calls OpenAI's /v1/audio/speech endpoint with automatic text chunking
 * for natural German audiobook narration in Rooted.
 */

export type OpenAITtsModel = 'tts-1' | 'tts-1-hd';
export type OpenAITtsVoice = 'onyx' | 'nova' | 'alloy' | 'fable' | 'echo' | 'shimmer';
export type TtsProvider = 'openai' | 'elevenlabs' | 'webspeech';

export interface OpenAIVoiceOption {
  id: OpenAITtsVoice;
  name: string;
  description: string;
}

export const OPENAI_VOICES: OpenAIVoiceOption[] = [
  { id: 'onyx', name: 'Onyx (Empfohlen)', description: 'Ruhige, tiefe & geerdete Erzählstimme' },
  { id: 'nova', name: 'Nova', description: 'Warm, klar & ausdrucksstark' },
  { id: 'alloy', name: 'Alloy', description: 'Ausgewogen & neutral' },
  { id: 'fable', name: 'Fable', description: 'Sanft, erzählerisch & nuanciert' },
  { id: 'echo', name: 'Echo', description: 'Ruhig, präsent & fokussiert' },
  { id: 'shimmer', name: 'Shimmer', description: 'Hell, freundlich & einfühlsam' },
];

export const OPENAI_MODELS: { id: OpenAITtsModel; label: string; description: string }[] = [
  { id: 'tts-1', label: 'tts-1 (Schnell)', description: 'Geringe Latenz, ideal für direktes Loslegen' },
  { id: 'tts-1-hd', label: 'tts-1-hd (Studio HD)', description: 'Höchste Audio-Qualität für Hörbuch-Genuss' },
];

const OPENAI_KEY_STORAGE = 'rooted_openai_key';
const OPENAI_VOICE_STORAGE = 'rooted_openai_voice';
const OPENAI_MODEL_STORAGE = 'rooted_openai_model';
const TTS_PROVIDER_STORAGE = 'rooted_tts_provider';

const MAX_CHUNK_CHARS = 3900; // OpenAI /v1/audio/speech limit is 4096 chars

export const getStoredOpenAIKey = (): string => {
  try {
    return localStorage.getItem(OPENAI_KEY_STORAGE) || '';
  } catch {
    return '';
  }
};

export const setStoredOpenAIKey = (key: string): void => {
  try {
    if (key.trim()) {
      localStorage.setItem(OPENAI_KEY_STORAGE, key.trim());
    } else {
      localStorage.removeItem(OPENAI_KEY_STORAGE);
    }
  } catch {
    // ignore storage errors
  }
};

export const getStoredOpenAIVoice = (): OpenAITtsVoice => {
  try {
    const stored = localStorage.getItem(OPENAI_VOICE_STORAGE) as OpenAITtsVoice | null;
    if (stored && OPENAI_VOICES.some((v) => v.id === stored)) {
      return stored;
    }
  } catch {
    // ignore
  }
  return 'onyx';
};

export const setStoredOpenAIVoice = (voice: OpenAITtsVoice): void => {
  try {
    localStorage.setItem(OPENAI_VOICE_STORAGE, voice);
  } catch {
    // ignore
  }
};

export const getStoredOpenAIModel = (): OpenAITtsModel => {
  try {
    const stored = localStorage.getItem(OPENAI_MODEL_STORAGE) as OpenAITtsModel | null;
    if (stored === 'tts-1' || stored === 'tts-1-hd') {
      return stored;
    }
  } catch {
    // ignore
  }
  return 'tts-1';
};

export const setStoredOpenAIModel = (model: OpenAITtsModel): void => {
  try {
    localStorage.setItem(OPENAI_MODEL_STORAGE, model);
  } catch {
    // ignore
  }
};

export const getStoredTtsProvider = (): TtsProvider => {
  try {
    const stored = localStorage.getItem(TTS_PROVIDER_STORAGE) as TtsProvider | null;
    if (stored === 'openai' || stored === 'elevenlabs' || stored === 'webspeech') {
      return stored;
    }
  } catch {
    // ignore
  }
  return 'openai';
};

export const setStoredTtsProvider = (provider: TtsProvider): void => {
  try {
    localStorage.setItem(TTS_PROVIDER_STORAGE, provider);
  } catch {
    // ignore
  }
};

/**
 * Strips markdown syntax so TTS reads clean natural prose without symbols.
 */
export function cleanMarkdownForSpeech(markdown: string): string {
  return markdown
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // [label](url) -> label
    .replace(/https?:\/\/\S+/g, '') // strip raw URLs
    .replace(/^#{1,6}\s+/gm, '') // strip heading markers
    .replace(/^>\s?/gm, '') // strip blockquote markers
    .replace(/^[-*•]\s+/gm, '') // strip bullet markers
    .replace(/^\d+\.\s+/gm, '') // strip numbered list markers
    .replace(/\*\*([^*]+)\*\*/g, '$1') // **bold** -> bold
    .replace(/\*([^*]+)\*/g, '$1') // *italic* -> italic
    .replace(/`([^`]+)`/g, '$1') // `code` -> code
    .replace(/^---+$/gm, '') // horizontal rules
    .replace(/\|/g, ' ') // table pipes
    .replace(/[ \t]{2,}/g, ' ') // collapse extra spaces
    .replace(/\n{3,}/g, '\n\n') // collapse excessive newlines
    .trim();
}

/**
 * Splits long text into chunks under maxChars (default 3900 <= OpenAI's 4096 limit),
 * preferring paragraph boundaries, then sentence boundaries, then word boundaries.
 */
export function chunkTextForOpenAI(text: string, maxChars = MAX_CHUNK_CHARS): string[] {
  const cleaned = cleanMarkdownForSpeech(text);
  if (!cleaned) return [];
  if (cleaned.length <= maxChars) return [cleaned];

  const paragraphs = cleaned.split(/\n\n+/);
  const chunks: string[] = [];
  let current = '';

  const pushCurrent = () => {
    if (current.trim()) {
      chunks.push(current.trim());
      current = '';
    }
  };

  for (const para of paragraphs) {
    const trimmedPara = para.trim();
    if (!trimmedPara) continue;

    if (trimmedPara.length > maxChars) {
      pushCurrent();
      // Split oversized paragraph by sentence endings
      const sentences = trimmedPara.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g) || [trimmedPara];
      for (const sentence of sentences) {
        const s = sentence.trim();
        if (!s) continue;

        if (s.length > maxChars) {
          pushCurrent();
          // Hard split on word boundaries as last resort
          let remaining = s;
          while (remaining.length > maxChars) {
            let splitIdx = remaining.lastIndexOf(' ', maxChars);
            if (splitIdx <= 0) splitIdx = maxChars;
            chunks.push(remaining.slice(0, splitIdx).trim());
            remaining = remaining.slice(splitIdx).trim();
          }
          if (remaining) current = remaining;
        } else if ((current ? current.length + 1 + s.length : s.length) <= maxChars) {
          current = current ? `${current} ${s}` : s;
        } else {
          pushCurrent();
          current = s;
        }
      }
      continue;
    }

    const candidate = current ? `${current}\n\n${trimmedPara}` : trimmedPara;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      pushCurrent();
      current = trimmedPara;
    }
  }

  pushCurrent();
  return chunks;
}

export interface GenerateOpenAISpeechOptions {
  text: string;
  voice?: OpenAITtsVoice;
  model?: OpenAITtsModel;
  apiKey?: string;
  signal?: AbortSignal;
}

/**
 * Generates a single MP3 audio blob/URL from OpenAI's /v1/audio/speech endpoint.
 */
export async function generateOpenAISpeechChunk({
  text,
  voice,
  model,
  apiKey,
  signal,
}: GenerateOpenAISpeechOptions): Promise<{ audioBlob: Blob; audioUrl: string }> {
  const key = (apiKey ?? getStoredOpenAIKey()).trim();
  const selectedVoice = voice || getStoredOpenAIVoice();
  const selectedModel = model || getStoredOpenAIModel();

  if (!key) {
    throw new Error('OpenAI API Key fehlt. Bitte in den Audio-Einstellungen hinterlegen.');
  }

  const input = text.slice(0, 4096);
  const response = await fetch('https://api.openai.com/v1/audio/speech', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: selectedModel,
      input,
      voice: selectedVoice,
      response_format: 'mp3',
    }),
    signal,
  });

  if (!response.ok) {
    let errorDetail = response.statusText;
    try {
      const errJson = await response.json();
      if (errJson?.error?.message) {
        errorDetail = errJson.error.message;
      }
    } catch {
      // ignore json parse error
    }
    throw new Error(`OpenAI TTS Fehler (${response.status}): ${errorDetail}`);
  }

  const audioBlob = await response.blob();
  const audioUrl = URL.createObjectURL(audioBlob);
  return { audioBlob, audioUrl };
}

export interface OpenAITtsPlaybackState {
  isPlaying: boolean;
  isGenerating: boolean;
  currentTime: number;
  duration: number;
  chunkIndex: number;
  totalChunks: number;
  error?: string;
}

/**
 * Sequential chunked audiobook player for OpenAI TTS.
 * Pre-fetches the next chunk while the current chunk is playing for smooth transitions.
 */
export class OpenAITtsPlayer {
  private chunks: string[] = [];
  private chunkUrls: Map<number, string> = new Map();
  private chunkDurations: Map<number, number> = new Map();
  private pendingFetches: Map<number, Promise<string>> = new Map();
  private audio: HTMLAudioElement | null = null;
  private abortController: AbortController | null = null;
  private currentChunkIndex = 0;
  private playbackRate = 1.0;
  private estimatedTotalDuration = 0;
  private isStopped = true;
  private voice?: OpenAITtsVoice;
  private model?: OpenAITtsModel;
  private apiKey?: string;
  private onStateChange?: (state: OpenAITtsPlaybackState) => void;
  private onEnd?: () => void;

  async start(options: {
    text: string;
    estimatedDurationSeconds: number;
    playbackRate?: number;
    voice?: OpenAITtsVoice;
    model?: OpenAITtsModel;
    apiKey?: string;
    onStateChange?: (state: OpenAITtsPlaybackState) => void;
    onEnd?: () => void;
  }): Promise<void> {
    this.stop();

    this.chunks = chunkTextForOpenAI(options.text);
    if (this.chunks.length === 0) {
      throw new Error('Kein vorlesbarer Text im Kapitel gefunden.');
    }

    this.isStopped = false;
    this.abortController = new AbortController();
    this.currentChunkIndex = 0;
    this.playbackRate = options.playbackRate || 1.0;
    this.estimatedTotalDuration = Math.max(options.estimatedDurationSeconds || 60, this.chunks.length * 30);
    this.voice = options.voice;
    this.model = options.model;
    this.apiKey = options.apiKey;
    this.onStateChange = options.onStateChange;
    this.onEnd = options.onEnd;

    await this.playChunk(0);
  }

  private getEstimatedChunkDuration(index: number): number {
    if (this.chunkDurations.has(index)) {
      return this.chunkDurations.get(index)!;
    }
    const totalChars = this.chunks.reduce((acc, c) => acc + c.length, 0) || 1;
    return (this.chunks[index].length / totalChars) * this.estimatedTotalDuration;
  }

  private getElapsedBeforeChunk(index: number): number {
    let sum = 0;
    for (let i = 0; i < index; i++) {
      sum += this.getEstimatedChunkDuration(i);
    }
    return sum;
  }

  private getTotalDuration(): number {
    let sum = 0;
    for (let i = 0; i < this.chunks.length; i++) {
      sum += this.getEstimatedChunkDuration(i);
    }
    return sum;
  }

  private emitState(partial: Partial<OpenAITtsPlaybackState>) {
    if (!this.onStateChange || this.isStopped) return;
    const chunkOffset = this.getElapsedBeforeChunk(this.currentChunkIndex);
    const audioTime = this.audio ? this.audio.currentTime : 0;
    this.onStateChange({
      isPlaying: this.audio ? !this.audio.paused : false,
      isGenerating: false,
      currentTime: chunkOffset + audioTime,
      duration: this.getTotalDuration(),
      chunkIndex: this.currentChunkIndex,
      totalChunks: this.chunks.length,
      ...partial,
    });
  }

  private fetchChunkUrl(index: number): Promise<string> {
    if (this.chunkUrls.has(index)) {
      return Promise.resolve(this.chunkUrls.get(index)!);
    }
    if (this.pendingFetches.has(index)) {
      return this.pendingFetches.get(index)!;
    }

    const promise = generateOpenAISpeechChunk({
      text: this.chunks[index],
      voice: this.voice,
      model: this.model,
      apiKey: this.apiKey,
      signal: this.abortController?.signal,
    }).then(({ audioUrl }) => {
      this.chunkUrls.set(index, audioUrl);
      this.pendingFetches.delete(index);
      return audioUrl;
    });

    this.pendingFetches.set(index, promise);
    return promise;
  }

  private async playChunk(index: number, seekOffsetSeconds = 0): Promise<void> {
    if (this.isStopped || index < 0 || index >= this.chunks.length) return;

    this.currentChunkIndex = index;
    if (this.audio) {
      this.audio.pause();
      this.audio.ontimeupdate = null;
      this.audio.onended = null;
      this.audio.onloadedmetadata = null;
      this.audio = null;
    }

    this.emitState({ isGenerating: true, isPlaying: false });

    try {
      const url = await this.fetchChunkUrl(index);
      if (this.isStopped) return;

      // Pre-fetch next chunk in background
      if (index + 1 < this.chunks.length) {
        this.fetchChunkUrl(index + 1).catch(() => {
          // Next chunk errors will be handled when it's actually played
        });
      }

      const audio = new Audio(url);
      audio.playbackRate = this.playbackRate;
      this.audio = audio;

      audio.onloadedmetadata = () => {
        if (audio.duration && isFinite(audio.duration)) {
          this.chunkDurations.set(index, audio.duration);
        }
        if (seekOffsetSeconds > 0 && seekOffsetSeconds < (audio.duration || Infinity)) {
          audio.currentTime = seekOffsetSeconds;
        }
        this.emitState({ isGenerating: false });
      };

      audio.ontimeupdate = () => {
        this.emitState({ isGenerating: false, isPlaying: !audio.paused });
      };

      audio.onended = () => {
        if (this.isStopped) return;
        if (index + 1 < this.chunks.length) {
          void this.playChunk(index + 1);
        } else {
          this.emitState({ isPlaying: false, currentTime: this.getTotalDuration() });
          if (this.onEnd) this.onEnd();
        }
      };

      await audio.play();
      this.emitState({ isGenerating: false, isPlaying: true });
    } catch (err) {
      if (this.isStopped || (err instanceof DOMException && err.name === 'AbortError')) {
        return;
      }
      const message = err instanceof Error ? err.message : 'OpenAI TTS Wiedergabe fehlgeschlagen';
      this.emitState({ isGenerating: false, isPlaying: false, error: message });
      throw err;
    }
  }

  pause(): void {
    if (this.audio && !this.audio.paused) {
      this.audio.pause();
      this.emitState({ isPlaying: false });
    }
  }

  async resume(): Promise<void> {
    if (this.audio && this.audio.paused) {
      await this.audio.play();
      this.emitState({ isPlaying: true });
    }
  }

  setPlaybackRate(rate: number): void {
    this.playbackRate = rate;
    if (this.audio) {
      this.audio.playbackRate = rate;
    }
  }

  async seek(seconds: number): Promise<void> {
    if (this.isStopped || this.chunks.length === 0) return;
    const total = this.getTotalDuration();
    const clamped = Math.max(0, Math.min(seconds, total));

    let accumulated = 0;
    for (let i = 0; i < this.chunks.length; i++) {
      const dur = this.getEstimatedChunkDuration(i);
      if (clamped <= accumulated + dur || i === this.chunks.length - 1) {
        const localOffset = Math.max(0, clamped - accumulated);
        if (i === this.currentChunkIndex && this.audio) {
          this.audio.currentTime = Math.min(localOffset, this.audio.duration || localOffset);
          this.emitState({});
        } else {
          await this.playChunk(i, localOffset);
        }
        return;
      }
      accumulated += dur;
    }
  }

  stop(): void {
    this.isStopped = true;
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
    if (this.audio) {
      this.audio.pause();
      this.audio.ontimeupdate = null;
      this.audio.onended = null;
      this.audio.onloadedmetadata = null;
      this.audio = null;
    }
    for (const url of this.chunkUrls.values()) {
      URL.revokeObjectURL(url);
    }
    this.chunkUrls.clear();
    this.chunkDurations.clear();
    this.pendingFetches.clear();
    this.chunks = [];
  }
}
