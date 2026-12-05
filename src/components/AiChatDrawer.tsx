import React, { useState, useRef, useEffect } from 'react';
import { RootedState, ChatMessage } from '../types';
import { VoiceInputButton } from './VoiceInputButton';
import { getLocalDateString } from '../utils/date';
import { RootedSheet } from './RootedSheet';
import {
  X,
  Send,
  Sparkles,
  Bot,
  User,
  Trash2,
  Settings,
  ShieldCheck,
  Flame,
  Lightbulb,
  Compass,
  ArrowRight,
} from 'lucide-react';

interface AiChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  state: RootedState;
  onUpdateChatMessages: (messages: ChatMessage[]) => void;
  onOpenSettings?: () => void;
}

export const AiChatDrawer: React.FC<AiChatDrawerProps> = ({
  isOpen,
  onClose,
  state,
  onUpdateChatMessages,
  onOpenSettings,
}) => {
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Kontext-Auswahl: Der Nutzer entscheidet transparent, was mitgesendet wird (Datenminimierung #37: Identität standardmäßig aus)
  const [includeIdentity, setIncludeIdentity] = useState(false);
  const [includeTodayCheckIn, setIncludeTodayCheckIn] = useState(true);
  const [includeCommitments, setIncludeCommitments] = useState(true);
  const [includeDailyAnchor, setIncludeDailyAnchor] = useState(true);
  const [showContextOptions, setShowContextOptions] = useState(false);

  const isEn = state.language === 'en';
  const isLv = state.language === 'lv';
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const today = getLocalDateString();
  const todayCheckIn = state.checkIns[today];
  const dailyAnchor = state.visionItems?.find((v) => v.isDailyAnchor);

  const messages = state.chatMessages || [];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [isOpen, messages, isLoading]);

  if (!isOpen) return null;

  const hasApiKey = Boolean(state.aiSettings?.apiKey && state.aiSettings.apiKey.trim().length > 5);

  const handleClearChat = () => {
    if (
      window.confirm(
        isEn
          ? 'Do you really want to clear the chat history?'
          : isLv
          ? 'Vai tiešām vēlaties notīrīt tērzēšanas vēsturi?'
          : 'Möchtest du den bisherigen Chatverlauf wirklich leeren?'
      )
    ) {
      onUpdateChatMessages([]);
    }
  };

  const buildSystemPrompt = () => {
    let prompt = `You are the grounded, warm, practical and deeply non-judgmental Self-Leadership Coach inside "Rooted — Game of Life".
Your purpose is to help the user:
- Connect the chain: Vision -> Identity -> Goal -> Commitment -> Action -> Reflection -> Return.
- Turn ideas and overwhelm into realistic, bite-sized next actions (especially 15-minute doable steps).
- Support their daily commitments (e.g. overcoming resistance, building consistency, taking small grounded actions).
- Guide them back with kindness when interrupted, honoring the principle that missing a day is just a pause, never a failure.
- Never use toxic positivity or shallow motivational fluff. Be honest, calm, grounded, and concise (prefer 2-4 well-crafted paragraphs or short bullet points).

Language to reply in: ${state.language === 'en' ? 'English' : state.language === 'lv' ? 'Latvian' : 'German'}.
`;

    if (includeIdentity && state.identity) {
      prompt += `\n[USER IDENTITY & VALUES]
- Name: ${state.identity.name || 'Friend'}
- Core Values: ${state.identity.values?.join(', ') || 'Clarity, Presence'}
- Target Identity: ${state.identity.targetIdentity || 'Living authentically in my power'}
- Empowering Beliefs: ${state.identity.empoweringBeliefs || 'One true step at a time is enough.'}
- Limiting Beliefs shedding: ${state.identity.limitingBeliefs || 'None stated'}`;
    }

    if (includeTodayCheckIn && todayCheckIn) {
      prompt += `\n[TODAY'S CHECK-IN (${today})]
- Energy Level: ${todayCheckIn.energyLevel || 'Not specified'}
- What is present & needed: ${todayCheckIn.presentAndNeeded || 'Not specified'}
- Planned single key step: ${todayCheckIn.keyStep || 'Not specified'}`;
    }

    if (includeCommitments && state.commitments && state.commitments.length > 0) {
      const activeCommitments = state.commitments
        .filter((c) => c.status === 'active')
        .map((c) => {
          let s = `- ${c.title} (Reason: ${c.reasonWhy || 'Internal calling'})`;
          if (c.smallVersion) {
            s += ` [Mini-Version für schwierige Tage: ${c.smallVersion}]`;
          }
          if (c.returnPlan) {
            s += ` [Wiedereinstiegs-Plan: ${c.returnPlan}]`;
          }
          return s;
        })
        .join('\n');
      prompt += `\n[ACTIVE COMMITMENTS]\n${activeCommitments}`;
    }

    if (includeDailyAnchor && dailyAnchor) {
      prompt += `\n[DAILY VISION & IDENTITY ANCHOR]
- Anchor: ${dailyAnchor.title} (${dailyAnchor.category})
- Meaning: ${dailyAnchor.description || 'Visual anchor for presence'}`;
    }

    return prompt;
  };

  const handleSendMessage = async (textToSend?: string) => {
    const content = (textToSend || inputText).trim();
    if (!content || isLoading) return;

    if (!hasApiKey) {
      setErrorMessage(
        isEn
          ? 'Please enter your API key in Settings first.'
          : isLv
          ? 'Lūdzu, vispirms ievadiet savu API atslēgu iestatījumos.'
          : 'Bitte hinterlege zuerst deinen API-Schlüssel in den Einstellungen.'
      );
      return;
    }

    const isCustomOpenRouter =
      state.aiSettings.provider === 'openrouter' || state.aiSettings.apiKey?.startsWith('sk-or-');
    const providerKey = isCustomOpenRouter ? 'openrouter' : 'openai';
    const providerDisplayName = isCustomOpenRouter ? 'OpenRouter' : 'OpenAI';
    const consentStorageKey = `rooted_ai_consent_${providerKey}`;

    const hasConsented =
      state.aiConsent?.provider === providerKey ||
      state.aiSettings?.consentGivenProvider === providerKey ||
      (() => {
        try {
          return localStorage.getItem(consentStorageKey) === 'true';
        } catch {
          return false;
        }
      })();

    if (!hasConsented) {
      const confirmed = window.confirm(
        isEn
          ? `External AI Service (${providerDisplayName}): Your message and selected context will be sent directly to ${providerDisplayName}. Rooted does not train its own models; provider policies depend on their terms and your API tier. Proceed?`
          : isLv
          ? `Ārējais AI pakalpojums (${providerDisplayName}): Jūsu ziņojums un izvēlētais konteksts tiks nosūtīts tieši uz ${providerDisplayName}. Turpināt?`
          : `Externer KI-Dienst (${providerDisplayName}): Deine Nachricht und der ausgewählte Kontext werden direkt an ${providerDisplayName} übertragen. Rooted betreibt kein eigenes Modelltraining; die Verarbeitung beim Anbieter richtet sich nach dessen API-Bedingungen. Zustimmen und senden?`
      );
      if (!confirmed) {
        return;
      }
      try {
        localStorage.setItem(consentStorageKey, 'true');
      } catch {
        // Ignore storage error
      }
    }

    setErrorMessage(null);
    const userMsg: ChatMessage = {
      id: 'msg-' + Date.now(),
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    };

    const newMessages = [...messages, userMsg];
    onUpdateChatMessages(newMessages);
    setInputText('');
    setIsLoading(true);

    try {
      const endpoint = isCustomOpenRouter
        ? 'https://openrouter.ai/api/v1/chat/completions'
        : 'https://api.openai.com/v1/chat/completions';

      const model =
        state.aiSettings.model ||
        (isCustomOpenRouter ? 'google/gemini-2.0-flash-001' : 'gpt-4o-mini');

      const systemPrompt = buildSystemPrompt();

      // Bereite Chat-Verlauf vor (letzte 10 Nachrichten für Kontext)
      const recentHistory = newMessages.slice(-10).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${state.aiSettings.apiKey?.trim()}`,
          ...(isCustomOpenRouter
            ? { 'HTTP-Referer': 'https://rooted.local', 'X-Title': 'Rooted App' }
            : {}),
        },
        body: JSON.stringify({
          model,
          messages: [{ role: 'system', content: systemPrompt }, ...recentHistory],
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`API Error (${response.status}): ${errText.slice(0, 150)}`);
      }

      const json = await response.json();
      const replyContent =
        json.choices?.[0]?.message?.content?.trim() ||
        (isEn
          ? 'I could not formulate a reply right now. Please try again.'
          : isLv
          ? 'Pašlaik nevarēju noformulēt atbildi. Lūdzu, mēģiniet vēlreiz.'
          : 'Ich konnte dazu gerade keine Antwort formulieren. Bitte versuche es erneut.');

      const assistantMsg: ChatMessage = {
        id: 'msg-' + Date.now(),
        role: 'assistant',
        content: replyContent,
        timestamp: new Date().toISOString(),
      };

      onUpdateChatMessages([...newMessages, assistantMsg]);
    } catch (err: any) {
      console.error('Chat error:', err);
      setErrorMessage(
        err.message ||
          (isEn
            ? 'Connection to AI service failed.'
            : isLv
            ? 'Savienojums ar AI pakalpojumu neizdevās.'
            : 'Verbindung zum KI-Dienst fehlgeschlagen.')
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const promptSuggestions = isEn
    ? [
        {
          icon: <Sparkles className="w-3.5 h-3.5 text-emerald-600" />,
          label: 'Find the next doable step',
          text: 'I want to make progress on my most important goal. Help me turn the next 15 minutes into a clear, concrete action.',
        },
        {
          icon: <Flame className="w-3.5 h-3.5 text-amber-500" />,
          label: 'Resolve resistance / block',
          text: 'I feel inner resistance and procrastination on my most important task. How can I start the smallest doable 10-minute version?',
        },
        {
          icon: <Compass className="w-3.5 h-3.5 text-emerald-600" />,
          label: 'Return after an interruption',
          text: 'I paused my commitment over the past few days. Help me step back in today with ease and zero guilt.',
        },
        {
          icon: <Lightbulb className="w-3.5 h-3.5 text-indigo-500" />,
          label: "Clarify today's focus",
          text: 'Given my energy level and my identity today, what is the one step that truly makes a difference?',
        },
      ]
    : [
        {
          icon: <Sparkles className="w-3.5 h-3.5 text-emerald-600" />,
          label: 'Nächsten machbaren Schritt finden',
          text: 'Ich möchte bei meinem wichtigsten Vorhaben vorankommen. Hilf mir, die nächsten 15 Minuten in eine klare, konkrete Handlung zu übersetzen.',
        },
        {
          icon: <Flame className="w-3.5 h-3.5 text-amber-500" />,
          label: 'Widerstand / Blockade lösen',
          text: 'Ich spüre gerade inneren Widerstand und Prokrastination bei meiner wichtigsten Aufgabe. Wie kann ich die kleinste machbare 10-Minuten-Version starten?',
        },
        {
          icon: <Compass className="w-3.5 h-3.5 text-emerald-600" />,
          label: 'Rückkehr nach Unterbrechung',
          text: 'Ich habe mein Commitment die letzten Tage pausiert. Hilf mir, ohne Schuldgefühle und mit Leichtigkeit heute wieder einzusteigen.',
        },
        {
          icon: <Lightbulb className="w-3.5 h-3.5 text-indigo-500" />,
          label: 'Fokus für heute klären',
          text: 'Was ist heute angesichts meines Energielevels und meiner Identität der eine Schritt, der wirklich einen Unterschied macht?',
        },
      ];

  return (
    <RootedSheet
      ariaLabel={isEn ? 'Rooted AI Companion' : isLv ? 'Rooted AI pavadonis' : 'Rooted KI-Begleiter'}
      onClose={onClose}
    >
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs animate-fadeIn">
      <div className="w-full max-w-xl h-full bg-white dark:bg-stone-900 shadow-2xl flex flex-col border-l border-stone-200 dark:border-stone-800">
        {/* Header */}
        <div className="px-5 py-4 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between bg-stone-50/70 dark:bg-stone-900/70">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center text-white shadow-sm">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif text-lg font-semibold text-stone-800 dark:text-stone-100">
                  Rooted AI Companion
                </h3>
                <span className="text-[10px] font-medium tracking-wide uppercase px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                  Self-Leadership
                </span>
              </div>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                {isEn ? 'Clarity, reflection & doable next steps' : isLv ? 'Skaidrība, refleksija un nākamie soļi' : 'Klarheit, Reflexion & machbare nächste Schritte'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {messages.length > 0 && (
              <button
                onClick={handleClearChat}
                title={isEn ? 'Clear chat history' : isLv ? 'Notīrīt vēsturi' : 'Chatverlauf leeren'}
                className="p-2 text-stone-400 hover:text-stone-600 dark:hover:text-stone-300 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Context Selection & Privacy Bar */}
        <div className="px-5 py-2.5 bg-stone-100/70 dark:bg-stone-800/50 border-b border-stone-200/70 dark:border-stone-800 text-xs">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setShowContextOptions(!showContextOptions)}
              className="flex items-center gap-1.5 font-medium text-stone-700 dark:text-stone-300 hover:text-emerald-700 dark:hover:text-emerald-400"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>{isEn ? 'Shared Context in Prompt' : isLv ? 'Kopīgotais konteksts' : 'Geteilter Kontext im Prompt'}</span>
              <span className="text-[11px] text-stone-500 font-normal">
                ({[includeIdentity, includeTodayCheckIn, includeCommitments, includeDailyAnchor].filter(Boolean).length} {isEn ? 'active' : isLv ? 'aktīvi' : 'aktiv'})
              </span>
            </button>
            {onOpenSettings && (
              <button
                onClick={onOpenSettings}
                className="flex items-center gap-1 text-stone-500 hover:text-stone-700 dark:hover:text-stone-300"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>{isEn ? 'API Settings' : 'API-Settings'}</span>
              </button>
            )}
          </div>

          {showContextOptions && (
            <div className="mt-2.5 pt-2.5 border-t border-stone-200 dark:border-stone-700 grid grid-cols-2 gap-2 text-stone-600 dark:text-stone-300 animate-fadeIn">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={includeIdentity}
                  onChange={(e) => setIncludeIdentity(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500"
                />
                <span>{isEn ? 'Identity & Values' : isLv ? 'Identitāte un vērtības' : 'Identität & Werte'}</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={includeTodayCheckIn}
                  onChange={(e) => setIncludeTodayCheckIn(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500"
                />
                <span>{isEn ? "Today's Check-in" : isLv ? 'Šodienas Check-in' : 'Heutiger Check-in'}</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={includeCommitments}
                  onChange={(e) => setIncludeCommitments(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500"
                />
                <span>{isEn ? 'Commitments & Actions' : isLv ? 'Apņemšanās un darbības' : 'Commitments & Handlungen'}</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={includeDailyAnchor}
                  onChange={(e) => setIncludeDailyAnchor(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500"
                />
                <span>{isEn ? 'Daily Anchor' : isLv ? 'Dienas enkurs' : 'Tages-Anker'}</span>
              </label>
            </div>
          )}
        </div>

        {/* Warning if no API Key */}
        {!hasApiKey && (
          <div className="p-4 mx-5 my-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200">
            <div className="flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
              <div className="space-y-1.5">
                <p className="font-semibold">
                  {isEn ? 'No AI key configured' : isLv ? 'Nav norādīta AI atslēga' : 'Kein KI-Schlüssel hinterlegt'}
                </p>
                <p className="text-amber-800/90 dark:text-amber-300/90 leading-relaxed">
                  {isEn
                    ? 'Rooted never fabricates fake responses. To receive real coaching insights from OpenRouter or OpenAI, please add your API key in Settings.'
                    : isLv
                    ? 'Rooted neizgudro viltus atbildes. Lai saņemtu reālu koučinga atbalstu no OpenRouter vai OpenAI, pievienojiet savu API atslēgu iestatījumos.'
                    : 'Rooted erfindet keine Schein-Antworten. Um echte Coaching-Antworten von OpenRouter oder OpenAI zu erhalten, trage deinen API-Schlüssel in den Einstellungen ein.'}
                </p>
                {onOpenSettings && (
                  <button
                    onClick={onOpenSettings}
                    className="inline-flex items-center gap-1.5 font-medium text-amber-950 dark:text-amber-100 underline decoration-amber-400 hover:text-emerald-700 transition-colors pt-1"
                  >
                    {isEn ? 'Add API key in Settings now →' : isLv ? 'Pievienot API atslēgu iestatījumos →' : 'Jetzt API-Key in Einstellungen eintragen →'}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Messages Container */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col justify-center items-center text-center py-8 text-stone-500 dark:text-stone-400">
              <div className="w-12 h-12 rounded-2xl bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-stone-400 dark:text-stone-500 mb-3">
                <Sparkles className="w-6 h-6 text-emerald-600" />
              </div>
              <h4 className="font-serif text-base font-semibold text-stone-800 dark:text-stone-200">
                {isEn ? 'Where would you like to start?' : isLv ? 'Ar ko vēlaties sākt?' : 'Womit möchtest du starten?'}
              </h4>
              <p className="text-xs max-w-sm mt-1 mb-6 text-stone-500">
                {isEn
                  ? 'Your coach helps you organize your thoughts, dissolve resistance around commitments, and choose realistic next steps.'
                  : isLv
                  ? 'Jūsu koučs palīdz sakārtot domas, pārvarēt pretestību un izvēlēties reālistiskus nākamos soļus.'
                  : 'Dein Coach hilft dir, Gedanken zu sortieren, Widerstand bei deinen Commitments zu lösen und realistische nächste Schritte zu wählen.'}
              </p>

              {/* Quick Prompt Cards */}
              <div className="w-full space-y-2 text-left">
                {promptSuggestions.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(item.text)}
                    className="w-full text-left p-3 rounded-xl border border-stone-200 dark:border-stone-800 hover:border-emerald-300 dark:hover:border-emerald-700 bg-stone-50/50 dark:bg-stone-800/40 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/20 transition-all text-xs flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-2.5">
                      {item.icon}
                      <span className="font-medium text-stone-700 dark:text-stone-200">
                        {item.label}
                      </span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-stone-400 group-hover:text-emerald-600 transition-transform group-hover:translate-x-0.5" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-7 h-7 rounded-lg bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-4 h-4" />
                  </div>
                )}
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-stone-800 dark:bg-stone-100 text-white dark:text-stone-900 rounded-br-xs'
                      : 'bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-100 rounded-bl-xs border border-stone-200/60 dark:border-stone-700/60'
                  }`}
                >
                  {msg.content}
                </div>
                {msg.role === 'user' && (
                  <div className="w-7 h-7 rounded-lg bg-stone-200 dark:bg-stone-700 text-stone-600 dark:text-stone-300 flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))
          )}

          {isLoading && (
            <div className="flex gap-3 justify-start">
              <div className="w-7 h-7 rounded-lg bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4 animate-pulse" />
              </div>
              <div className="bg-stone-100 dark:bg-stone-800 rounded-2xl px-4 py-3 border border-stone-200/60 dark:border-stone-700/60 flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-emerald-600 animate-bounce" />
                <div className="w-2 h-2 rounded-full bg-emerald-600 animate-bounce [animation-delay:0.2s]" />
                <div className="w-2 h-2 rounded-full bg-emerald-600 animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          )}

          {errorMessage && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300">
              {errorMessage}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="p-4 border-t border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-900/70">
          <div className="relative flex items-end gap-2 bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-700 rounded-2xl p-1.5 focus-within:ring-2 focus-within:ring-emerald-500 focus-within:border-emerald-500 shadow-xs">
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={isEn ? 'Write your thoughts or question...' : isLv ? 'Uzrakstiet savas domas vai jautājumu...' : 'Schreibe deine Gedanken oder Frage...'}
              rows={2}
              className="flex-1 bg-transparent px-3 py-1.5 text-sm resize-none focus:outline-hidden text-stone-800 dark:text-stone-100 placeholder-stone-400"
            />

            <div className="flex items-center gap-1 self-end pb-1 pr-1">
              <VoiceInputButton
                onTranscript={(text) => setInputText((prev) => (prev ? `${prev} ${text}` : text))}
                language={state.language}
                whisperApiKey={state.aiSettings?.whisperApiKey || state.aiSettings?.apiKey}
                whisperProvider={state.aiSettings?.whisperProvider || 'groq'}
                className="text-stone-500 hover:text-emerald-700 p-2 rounded-xl"
              />

              <button
                onClick={() => handleSendMessage()}
                disabled={!inputText.trim() || isLoading}
                className="p-2.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-xs"
                title={isEn ? 'Send message (Enter)' : isLv ? 'Nosūtīt ziņu (Enter)' : 'Nachricht senden (Enter)'}
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
          <p className="text-[10px] text-stone-400 dark:text-stone-500 mt-2 text-center leading-relaxed">
            {isEn
              ? 'Direct API connection to your chosen provider (OpenRouter or OpenAI). Rooted does not train its own models; provider retention and training policies depend on their terms and your API tier.'
              : isLv
              ? 'Tiešs API savienojums ar izvēlēto pakalpojumu sniedzēju (OpenRouter vai OpenAI). Rooted neveic savu modeļu apmācību; datu apstrāde pie pakalpojumu sniedzēja ir atkarīga no tā API noteikumiem.'
              : 'Direkte API-Verbindung an deinen gewählten Anbieter (OpenRouter oder OpenAI). Rooted betreibt kein eigenes Modelltraining; die Verarbeitung beim Anbieter richtet sich nach dessen API-Bedingungen und deinem Tarif.'}
          </p>
        </div>
      </div>
    </div>
    </RootedSheet>
  );
};
