import React, { useState, useEffect, useRef } from 'react';
import { Mic, Loader2, Sparkles } from 'lucide-react';
import { transcribeAudioWithWhisper } from '../utils/whisper';

interface VoiceInputButtonProps {
  onTranscript: (text: string) => void;
  language?: string;
  className?: string;
  title?: string;
  whisperApiKey?: string;
  whisperProvider?: 'groq' | 'openai';
}

export const VoiceInputButton: React.FC<VoiceInputButtonProps> = ({
  onTranscript,
  language = 'en',
  className = '',
  title,
  whisperApiKey,
  whisperProvider = 'groq',
}) => {
  const isEn = language === 'en';
  const isLv = language === 'lv';
  const resolvedTitle = title ?? (isEn ? 'Dictate by voice' : isLv ? 'Diktēt ar balsi' : 'Per Sprache diktieren');
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isWebSpeechSupported, setIsWebSpeechSupported] = useState(false);

  // Whisper MediaRecorder Refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Web Speech Fallback Ref
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      setIsWebSpeechSupported(true);
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = language === 'de' ? 'de-DE' : language === 'lv' ? 'lv-LV' : 'en-US';

      recognition.onresult = (event: any) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript.trim()) {
          onTranscript(finalTranscript.trim());
        }
      };

      recognition.onerror = (event: any) => {
        if (event.error !== 'no-speech') {
          console.warn('Speech recognition warning:', event.error);
          setIsRecording(false);
        }
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (_) {}
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
    };
  }, [language, onTranscript]);

  const ensureWhisperConsent = (): boolean => {
    const consentKey = `rooted_whisper_consent_${whisperProvider}`;
    try {
      if (localStorage.getItem(consentKey) === 'true') {
        return true;
      }
    } catch {
      // Fallback to prompt
    }

    const providerLabel = whisperProvider === 'openai' ? 'OpenAI' : 'Groq';
    const confirmed = window.confirm(
      isEn
        ? `AI Voice Input (${providerLabel} Whisper): Your voice recording will be sent directly to ${providerLabel} for transcription. Do you consent to sending voice recordings to ${providerLabel}?`
        : isLv
        ? `AI balss ievade (${providerLabel} Whisper): Jūsu balss ieraksts tiks nosūtīts ${providerLabel} transkripcijai. Vai piekrītat balss ieraksta nosūtīšanai uz ${providerLabel}?`
        : `KI-Spracheingabe (${providerLabel} Whisper): Deine Sprachaufnahme wird zur Transkription direkt an ${providerLabel} gesendet. Möchtest du der Übertragung an ${providerLabel} zustimmen?`
    );

    if (confirmed) {
      try {
        localStorage.setItem(consentKey, 'true');
      } catch {
        // Ignore storage error
      }
      return true;
    }
    return false;
  };

  const startWhisperRecording = async () => {
    if (!ensureWhisperConsent()) {
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const mediaRecorder = new MediaRecorder(stream);

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        // Stream-Tracks stoppen (Mikrofon ausschalten)
        stream.getTracks().forEach((track) => track.stop());

        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        if (audioBlob.size > 1000) {
          if (localStorage.getItem(`rooted_whisper_consent_${whisperProvider}`) !== 'true') {
            return;
          }
          setIsTranscribing(true);
          try {
            const text = await transcribeAudioWithWhisper({
              audioBlob,
              apiKey: whisperApiKey!,
              provider: whisperProvider,
              language,
            });
            if (text) {
              onTranscript(text);
            }
          } catch (err: any) {
            console.error('Whisper transcription error:', err);
            alert(
              isEn
                ? `Whisper transcription failed: ${err.message || 'Error'}`
                : isLv
                ? `Whisper transkripcija neizdevās: ${err.message || 'Kļūda'}`
                : `Whisper-Transkription fehlgeschlagen: ${err.message || 'Fehler'}`
            );
          } finally {
            setIsTranscribing(false);
          }
        }
      };

      mediaRecorder.start();
      mediaRecorderRef.current = mediaRecorder;
      setIsRecording(true);
    } catch (err) {
      console.error('Microphone access denied:', err);
      alert(
        isEn
          ? 'Microphone access not permitted or unavailable.'
          : isLv
          ? 'Mikrofona piekļuve nav atļauta vai nav pieejama.'
          : 'Mikrofon-Zugriff nicht gestattet oder nicht verfügbar.'
      );
      setIsRecording(false);
    }
  };

  const stopWhisperRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const toggleRecording = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    // Modus A: Whisper Cloud Transkription (wenn API Key vorhanden)
    if (whisperApiKey && whisperApiKey.trim()) {
      if (isRecording) {
        stopWhisperRecording();
      } else {
        startWhisperRecording();
      }
      return;
    }

    // Mode B: Web Speech API Fallback
    if (!recognitionRef.current) {
      alert(
        isEn
          ? 'Web Speech API is not supported by this browser. Tip: Add a Groq/Whisper API key in Settings for AI transcription.'
          : isLv
          ? 'Šī pārlūkprogramma neatbalsta Web Speech API. Padoms: pievienojiet Groq/Whisper API atslēgu iestatījumos.'
          : 'Die Web Speech API wird von diesem Browser nicht unterstützt. Tipp: Hinterlege in den Einstellungen einen Groq/Whisper API-Key für KI-Transkription.'
      );
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      try {
        recognitionRef.current.lang =
          language === 'de' ? 'de-DE' : language === 'lv' ? 'lv-LV' : 'en-US';
        recognitionRef.current.start();
        setIsRecording(true);
      } catch (err) {
        console.warn('Recognition start error:', err);
      }
    }
  };

  if (!isWebSpeechSupported && (!whisperApiKey || !whisperApiKey.trim())) {
    return null;
  }

  const isWhisperActive = Boolean(whisperApiKey && whisperApiKey.trim());
  const whisperModeLabel = `KI-Spracheingabe (${whisperProvider === 'openai' ? 'OpenAI Whisper' : 'Groq Whisper'})`;
  const browserModeLabel = 'Browser-Spracheingabe (Web Speech API)';
  const modeLabel = isWhisperActive ? whisperModeLabel : browserModeLabel;

  return (
    <button
      type="button"
      onClick={toggleRecording}
      disabled={isTranscribing}
      aria-label={modeLabel}
      title={
        isTranscribing
          ? isEn
            ? `${whisperModeLabel} — Transcribing your words...`
            : isLv
            ? `${whisperModeLabel} — Transkribē jūsu vārdus...`
            : `${whisperModeLabel} — Transkribiert deine Worte...`
          : isRecording
          ? isEn
            ? 'Stop recording & insert'
            : isLv
            ? 'Apturēt ierakstu un ievietot'
            : 'Aufnahme beenden & einfügen'
          : isWhisperActive
          ? `${whisperModeLabel} — ${resolvedTitle}`
          : `${browserModeLabel} — ${resolvedTitle}`
      }
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
        isTranscribing
          ? 'bg-amber-100 text-amber-800 animate-pulse'
          : isRecording
          ? 'bg-red-500 text-white animate-pulse shadow-md ring-2 ring-red-300'
          : isWhisperActive
          ? 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200'
          : 'bg-[#EDE8DE]/80 text-[#556358] hover:bg-[#DDD6C8] hover:text-[#1C261F]'
      } ${className}`}
    >
      {isTranscribing ? (
        <>
          <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-700" />
          <span className="text-[11px] font-semibold">
            {isEn ? 'Transcribing...' : isLv ? 'Transkribē...' : 'Transkribiere...'}
          </span>
        </>
      ) : isRecording ? (
        <>
          <span className="w-2 h-2 rounded-full bg-white animate-ping" />
          <Mic className="w-3.5 h-3.5" />
          <span className="text-[11px] font-semibold">
            {isEn ? 'Recording...' : isLv ? 'Ieraksta...' : 'Aufnahme...'}
          </span>
        </>
      ) : (
        <>
          <Mic className="w-3.5 h-3.5" />
          {isWhisperActive && <Sparkles className="w-2.5 h-2.5 text-emerald-600 -ml-0.5" />}
          <span className="text-[11px] hidden sm:inline">
            {isWhisperActive
              ? whisperModeLabel
              : isEn
              ? 'Browser Speech (Web Speech API)'
              : isLv
              ? 'Pārlūka balss (Web Speech API)'
              : browserModeLabel}
          </span>
        </>
      )}
    </button>
  );
};
