import React, { useState } from 'react';
import {
  Shield,
  Calendar,
  Flame,
  Users,
  AlertTriangle,
  Lock,
  Sparkles,
  X,
  Compass,
  CheckCircle2,
  HeartHandshake,
  Check,
  ArrowLeft,
} from 'lucide-react';
import { Language } from '../types';
import { RootedSheet } from './RootedSheet';

interface ResetGuidelinesModalProps {
  isOpen: boolean;
  onClose: () => void;
  language?: Language;
  onOpenKickoff?: () => void;
}

export const ResetGuidelinesModal: React.FC<ResetGuidelinesModalProps> = ({
  isOpen,
  onClose,
  language = 'de',
  onOpenKickoff,
}) => {
  const [activeTab, setActiveTab] = useState<'framework' | 'standards' | 'safety' | null>(null);

  if (!isOpen) return null;

  const isDe = language === 'de';
  const isLv = language === 'lv';
  const handleClose = () => {
    setActiveTab(null);
    onClose();
  };

  const t = {
    modalTitle: isDe
      ? 'Reset verstehen & Richtlinien'
      : isLv
      ? 'Izprast Reset & Vadlīnijas'
      : 'Understanding Reset & Guidelines',
    subtitle: isDe
      ? 'Zeitmodell, Standards und Sicherheit'
      : isLv
      ? 'Laiks, principi un drošība'
      : 'Timing, standards, and safety',
    tabFramework: isDe ? 'Zeitmodell' : isLv ? 'Laika modelis' : 'Time model',
    tabStandards: isDe ? 'Gemeinsames Minimum' : isLv ? 'Kopīgais minimums' : 'Shared minimum',
    tabSafety: isDe ? 'Sicherheit' : isLv ? 'Drošība' : 'Safety',
    btnBack: isDe ? 'Zurück' : isLv ? 'Atpakaļ' : 'Back',
    btnClose: isDe ? 'Schließen' : isLv ? 'Aizvērt' : 'Close',
    btnStart: isDe ? 'Zum Reset-Setup' : isLv ? 'Uz Reset iestatīšanu' : 'Open Reset Setup',
  };

  return (
    <RootedSheet ariaLabel={t.modalTitle} onClose={handleClose}>
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.modalTitle}
      className="fixed inset-0 z-50 flex flex-col justify-end sm:justify-center sm:items-center p-0 sm:p-4 bg-[#1C261F]/75 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div className="bg-[#FAF7F2] border-t sm:border border-[#DDD6C8] rounded-t-3xl sm:rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[92dvh] sm:max-h-[88vh] h-[92dvh] sm:h-auto">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#DDD6C8]/70 flex items-center justify-between shrink-0 bg-white/80 backdrop-blur-xs">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-emerald-50 text-[#2E4736] border border-[#BFD4C3]">
              <Compass className="w-5 h-5 text-[#2E4736]" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm sm:text-base font-bold font-serif text-[#1C261F]">
                  {activeTab === null
                    ? t.modalTitle
                    : activeTab === 'framework'
                    ? t.tabFramework
                    : activeTab === 'standards'
                    ? t.tabStandards
                    : t.tabSafety}
                </span>
              </div>
              {activeTab === null && (
                <p className="text-[11px] text-[#556358]">{t.subtitle}</p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label={t.btnClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-[#EDE8DE] transition-colors cursor-pointer"
            title={t.btnClose}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {activeTab === null ? (
          <nav aria-label={t.modalTitle} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-3">
            {([
              { id: 'framework', icon: Calendar, title: t.tabFramework, description: isDe ? 'Zeitraum und Gruppe' : isLv ? 'Laiks un grupa' : 'Timing and group' },
              { id: 'standards', icon: Flame, title: t.tabStandards, description: isDe ? 'Was gilt für alle?' : isLv ? 'Kas attiecas uz visiem?' : 'What applies to everyone?' },
              { id: 'safety', icon: Shield, title: t.tabSafety, description: isDe ? 'Gesundheit und Grenzen' : isLv ? 'Veselība un robežas' : 'Health and boundaries' },
            ] as const).map(({ id, icon: Icon, title, description }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className="flex w-full items-center gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 text-left text-[var(--text-main)] hover:bg-[var(--bg-muted)]"
              >
                <Icon className="h-5 w-5 text-[var(--accent)]" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">{title}</span>
                  <span className="block text-xs text-[var(--text-muted)]">{description}</span>
                </span>
                <span aria-hidden="true">→</span>
              </button>
            ))}
          </nav>
        ) : (
          <>
            <div className="border-b border-[var(--border-subtle)] px-5 py-3">
              <button
                type="button"
                onClick={() => setActiveTab(null)}
                className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-main)]"
              >
                <ArrowLeft className="h-4 w-4" />
                {t.btnBack}
              </button>
            </div>
            {/* Topic details */}
            <div className="p-5 sm:p-6 overflow-y-auto overscroll-contain space-y-4 flex-1 min-h-0 text-[#1C261F]">
          {/* TAB 1: ZEITMODELL & GEMEINSCHAFT */}
          {activeTab === 'framework' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="p-3.5 bg-white rounded-2xl border border-[#DDD6C8] space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#2E4736]">
                  <Users className="w-4 h-4" />
                  <span>{isDe ? 'Ein gemeinsames Programm für alle' : isLv ? 'Viena programma visiem' : 'One Shared Program for All'}</span>
                </div>
                <p className="text-xs text-stone-700 leading-relaxed">
                  {isDe
                    ? 'Alle Teilnehmenden gehen durch denselben gemeinsamen 2-Wochen-Container. Es gibt ein klares gemeinsames Minimum für alle aktiven Tage sowie einen optionalen persönlichen Plan für individuelle Vertiefung — ohne künstliche Trennung oder starre Dogmen.'
                    : isLv
                    ? 'Visi dalībnieki ir vienā kopīgā 2 nedēļu telpā. Ir skaidrs kopīgais minimums visām aktīvajām dienām un brīvprātīgs personīgais plāns individuālam padziļinājumam.'
                    : 'All participants share one united 2-week container. There is a clear shared minimum for all active days plus an optional personal plan for individual deepening — without rigid dogma.'}
                </p>
              </div>

              {/* Wochen-Struktur */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-600 px-1">
                  {isDe ? 'Das 2-Wochen-Zeitmodell & Wochenende' : isLv ? '2 nedēļu laika modelis un nedēļas nogale' : 'The 2-Week Time Model & Weekend'}
                </h4>

                <div className="p-3.5 bg-white rounded-2xl border border-[#DDD6C8] flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-emerald-50 text-[#2E4736] shrink-0 mt-0.5">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#1C261F]">
                        {isDe ? 'Montag bis Freitag (10 aktive Reset-Tage)' : isLv ? 'Pirmdiena līdz piektdiena (10 aktīvas dienas)' : 'Monday to Friday (10 active reset days)'}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-600 leading-relaxed">
                      {isDe
                        ? 'Zehn aktive Reset-Tage verteilt auf zwei Arbeitswochen. An jedem aktiven Reset-Tag gibt es einen täglichen Gruppen-Check-in in der WhatsApp-Gruppe (per Text, Sprache, Video oder in einem stattfindenden Call). Tiefe und Video sind freiwillig — es besteht keine Skool-Pflicht.'
                        : isLv
                        ? 'Desmit aktīvas dienas divu darba nedēļu laikā. Katru aktīvo dienu notiek ikdienas čekins WhatsApp grupā (teksts, balss, video vai zvana laikā). Dziļums un video ir brīvprātīgi — nav Skool pienākuma.'
                        : 'Ten active reset days across two work weeks. Every active reset day includes a daily check-in in the WhatsApp group (via text, voice, video, or in a scheduled call). Depth and video are voluntary — never a Skool obligation.'}
                    </p>
                  </div>
                </div>

                <div className="p-3.5 bg-white rounded-2xl border border-[#DDD6C8] flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-amber-50 text-amber-800 shrink-0 mt-0.5">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#1C261F]">
                        {isDe ? 'Samstag: Bewusste Lockerung' : isLv ? 'Sestdiena: Apzināta atslodze' : 'Saturday: Conscious Loosening'}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-600 leading-relaxed">
                      {isDe
                        ? 'Am Samstag darf eine persönliche oder gemeinsame Verzichtssache bewusst gelockert und in der Gruppe geteilt werden.'
                        : isLv
                        ? 'Sestdien drīkst apzināti atslābināt vienu personīgo vai kopīgo atturības lietu un padalīties ar to grupā.'
                        : 'On Saturday, one personal or shared abstinence rule may be consciously loosened and shared within the group.'}
                    </p>
                  </div>
                </div>

                <div className="p-3.5 bg-white rounded-2xl border border-[#DDD6C8] flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-stone-100 text-stone-700 shrink-0 mt-0.5">
                    <Users className="w-4 h-4" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#1C261F]">
                        {isDe ? 'Sonntag: Regeln gelten wieder & Männerkreis' : isLv ? 'Svētdiena: Noteikumi atkal spēkā & Vīru aplis' : 'Sunday: Rules Apply Again & Men’s Circle'}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-600 leading-relaxed">
                      {isDe
                        ? 'Am Sonntag gelten die Verzichtsregeln wieder; die täglichen Rituale sind freiwillig. Sonntagabend findet der gemeinsame Online-Männerkreis statt.'
                        : isLv
                        ? 'Svētdien atturības noteikumi atkal ir spēkā; rituāli ir brīvprātīgi. Svētdienas vakarā notiek tiešsaistes vīru aplis.'
                        : 'On Sunday, abstinence rules apply again; daily rituals remain voluntary. Sunday evening hosts the online Men’s Circle.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Auftakt-Notiz */}
              <div className="p-3 rounded-xl bg-stone-100/80 border border-stone-200 text-[11px] text-stone-600 space-y-1">
                <span className="font-bold text-stone-800 block">
                  {isDe ? 'Gemeinsamer Ablauf:' : isLv ? 'Kopīgā gaita:' : 'Shared Flow:'}
                </span>
                <p>
                  {isDe
                    ? 'Sonntagabend ist unser gemeinsamer Auftakt (Tag 0 im Männerkreis); am Montag beginnt Tag 1. So verteilen sich die 10 aktiven Tage klar auf Mo–Fr über zwei Wochen.'
                    : isLv
                    ? 'Svētdienas vakars ir kopīgs ievads (Diena 0 vīru aplī); pirmdienā sākas Diena 1.'
                    : 'Sunday evening is our unified kickoff (Day 0 in the men’s circle); Monday starts Day 1. This cleanly maps the 10 active days to Mon–Fri across two weeks.'}
                </p>
              </div>
            </div>
          )}

          {/* TAB 2: GEMEINSAMES MINIMUM VS PERSÖNLICHER PLAN */}
          {activeTab === 'standards' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="p-3.5 bg-white rounded-2xl border border-[#DDD6C8] space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#2E4736]">
                    <Flame className="w-4 h-4 text-[#2E4736]" />
                    <span>
                      {isDe
                        ? 'Gemeinsames Minimum (verpflichtend an aktiven Tagen)'
                        : isLv
                        ? 'Kopīgais minimums (obligāts aktīvajās dienās)'
                        : 'Shared Minimum (mandatory on active days)'}
                    </span>
                  </div>
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-[#2E4736]">
                    {isDe ? 'Basis für alle' : isLv ? 'Pamats visiem' : 'Base for All'}
                  </span>
                </div>
                <p className="text-xs text-stone-700 leading-relaxed">
                  {isDe
                    ? 'Diese fünf Punkte bilden das schlanke, gemeinsame Fundament für alle Teilnehmenden an den 10 aktiven Reset-Tagen:'
                    : isLv
                    ? 'Šie pieci punkti veido kopīgo pamatu visiem dalībniekiem 10 aktīvajās Reset dienās:'
                    : 'These five elements form the lean shared foundation for all participants across the 10 active Reset days:'}
                </p>

                <ul className="space-y-2.5 pt-1 text-xs text-stone-800">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#2E4736] shrink-0 mt-0.5" />
                    <div>
                      <strong>
                        {isDe ? '2× 15 Min Meditation / Stille:' : isLv ? '2× 15 min meditācija / klusums:' : '2× 15 min Meditation / Stillness:'}
                      </strong>{' '}
                      {isDe
                        ? '15 Minuten morgens und 15 Minuten abends. Die Form darf sanft sein.'
                        : isLv
                        ? '15 minūtes no rīta un 15 minūtes vakarā. Forma drīkst būt saudzīga.'
                        : '15 minutes in the morning and 15 minutes in the evening. The form may be gentle.'}
                    </div>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#2E4736] shrink-0 mt-0.5" />
                    <div>
                      <strong>
                        {isDe ? 'Morning Pages jeden Morgen:' : isLv ? 'Morning Pages katru rītu:' : 'Morning Pages every morning:'}
                      </strong>{' '}
                      {isDe
                        ? 'Frei schreiben, ohne es schön machen zu müssen. 3 Seiten sind eine Empfehlung, freies Schreiben oder 1 kurze Seite als sanfte Form zählen genauso (kein starres Dogma von „genau 3 handschriftlichen Seiten“).'
                        : isLv
                        ? 'Brīvi rakstīt bez vajadzības to padarīt skaistu. 3 lappuses ir ieteikums, taču der arī brīva rakstīšana vai 1 īsa lappuse saudzīgā formā.'
                        : 'Write freely without needing to make it pretty. 3 pages are a recommendation, while free writing or 1 short page as a gentle form is equally welcome (never a rigid 3-handwritten-page dogma).'}
                    </div>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#2E4736] shrink-0 mt-0.5" />
                    <div>
                      <strong>
                        {isDe
                          ? 'Kurzer Abend-Rückblick mit genau diesen 3 Fragen:'
                          : isLv
                          ? 'Īss vakara atskats ar tieši šiem 3 jautājumiem:'
                          : 'Brief Evening Review with these exact 3 questions:'}
                      </strong>{' '}
                      <span className="block mt-0.5 text-stone-700">
                        {isDe
                          ? '1. Wie fühle ich mich gerade? · 2. Wofür bin ich dankbar? · 3. Was habe ich heute gelernt?'
                          : isLv
                          ? '1. Kā es šobrīd jūtos? · 2. Par ko es esmu pateicīgs? · 3. Ko es šodien iemācījos?'
                          : '1. How am I feeling right now? · 2. What am I grateful for? · 3. What did I learn today?'}
                      </span>
                    </div>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#2E4736] shrink-0 mt-0.5" />
                    <div>
                      <strong>
                        {isDe
                          ? 'Täglicher Gruppen-Check-in in der WhatsApp-Gruppe:'
                          : isLv
                          ? 'Ikdienas čekins WhatsApp grupā:'
                          : 'Daily Group Check-in in the WhatsApp Group:'}
                      </strong>{' '}
                      {isDe
                        ? 'An jedem aktiven Reset-Tag per Text, Sprache, Video oder in einem stattfindenden Call. Tiefe und Video sind freiwillig (keine Skool-Pflicht).'
                        : isLv
                        ? 'Katrā aktīvajā Reset dienā ar tekstu, balsi, video vai zvana laikā. Dziļums un video ir brīvprātīgi (nav Skool pienākuma).'
                        : 'On every active Reset day via text, voice, video, or during a live call. Depth and video are voluntary (no Skool obligation).'}
                    </div>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#2E4736] shrink-0 mt-0.5" />
                    <div>
                      <strong>
                        {isDe ? 'Schlanke gemeinsame Stimulationsgrenze (Clean Shield):' : isLv ? 'Kopīgā stimulu robeža (Clean Shield):' : 'Lean Shared Stimulus Boundary (Clean Shield):'}
                      </strong>{' '}
                      {isDe
                        ? 'Für die 10 aktiven Tage: kein Pornografiekonsum; kein privates Social-Media-Scrolling und keine Kurzvideos (Reels/Shorts/TikTok); kein Unterhaltungs-Streaming und keine Videospiele. Arbeit und Kursmaterial sind ausgenommen. Musik ist erlaubt.'
                        : isLv
                        ? '10 aktīvajām dienām: bez pornogrāfijas; bez privātas sociālo tīklu ritināšanas un īsvideo (Reels/Shorts/TikTok); bez izklaides straumēšanas un videospēlēm. Darbs un kursa materiāli ir izņēmums. Mūzika ir atļauta.'
                        : 'For the 10 active days: no pornography; no private social media scrolling and no short-form video (Reels/Shorts/TikTok); no entertainment streaming and no video games. Work and course material are exempt. Music is allowed.'}
                    </div>
                  </li>
                </ul>
              </div>

              {/* Persönlicher Plan (Optional) */}
              <div className="p-3.5 bg-emerald-50/70 rounded-2xl border border-emerald-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-900">
                    <HeartHandshake className="w-4 h-4 text-emerald-700" />
                    <span>
                      {isDe
                        ? 'Persönlicher Plan (optional anwählbar, keine Pflicht)'
                        : isLv
                        ? 'Personīgais plāns (brīvprātīgs, nav obligāts)'
                        : 'Personal Plan (optional, never mandatory)'}
                    </span>
                  </div>
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                    {isDe ? 'Freiwillige Vertiefung' : isLv ? 'Brīvprātīgi' : 'Optional'}
                  </span>
                </div>
                <p className="text-xs text-emerald-950 leading-relaxed">
                  {isDe
                    ? 'Alles Weitere gehört in deinen persönlichen Plan und ist nicht automatisch Pflicht: weitere Verzichtspunkte (z. B. Alkohol, Zucker/Junkfood, Freizeit-Cannabis), tägliches Lesen, Buddy-Kontakt, Bewegung, Kälte (kalte Dusche), Digital Sunset oder weniger Koffein/Nikotin — wähle nur, was dich im Alltag trägt und gesundheitlich sicher ist.'
                    : isLv
                    ? 'Viss pārējais ietilpst tavā personīgajā plānā un nav automātiski obligāts: papildu atturības punkti (piem., alkohols, cukurs/neveselīga pārtika, kaņepes), ikdienas lasīšana, Buddy kontakts, kustība, auksts ūdens, Digital Sunset vai mazāk kofeīna/nikotīna — izvēlies tikai to, kas tevi atbalsta un ir droši.'
                    : 'Everything else belongs to your personal plan and is never automatically mandatory: additional abstinence items (e.g. alcohol, sugar/junk food, recreational cannabis), daily reading, buddy contact, movement, cold water, Digital Sunset, or less caffeine/nicotine — choose only what supports you and is safe.'}
                </p>
              </div>
            </div>
          )}

          {/* TAB 3: SCHUTZ- & GESUNDHEITSGRENZEN */}
          {activeTab === 'safety' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="p-3.5 bg-rose-50/80 rounded-2xl border border-rose-200 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-900">
                  <AlertTriangle className="w-4 h-4 text-rose-700" />
                  <span>{isDe ? 'Gesundheit & Medizinische Grenzen' : isLv ? 'Veselība & Medicīniskās robežas' : 'Health & Medical Boundaries'}</span>
                </div>
                <ul className="space-y-1.5 text-xs text-rose-950 leading-relaxed">
                  <li className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-600 mt-1.5 shrink-0" />
                    <span>
                      <strong>
                        {isDe
                          ? 'Keine eigenmächtigen Medikamenten-Änderungen:'
                          : isLv
                          ? 'Nemainīt izrakstītās zāles:'
                          : 'Never alter prescribed medication:'}
                      </strong>{' '}
                      {isDe
                        ? 'Verschriebene Medikamente dürfen niemals eigenmächtig abgesetzt oder verändert werden.'
                        : isLv
                        ? 'Izrakstītās zāles nekad neatcel un nemaini pats.'
                        : 'Never stop or modify prescribed medication on your own.'}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-600 mt-1.5 shrink-0" />
                    <span>
                      <strong>
                        {isDe
                          ? 'Kein gefährlicher Kaltentzug:'
                          : isLv
                          ? 'Nekāda bīstama strauja atmešana:'
                          : 'No dangerous cold-turkey withdrawal:'}
                      </strong>{' '}
                      {isDe
                        ? 'Bei möglicher Substanzabhängigkeit oder körperlicher Entzugsgefahr kein gefährlicher Kaltentzug ohne ärztliche Begleitung.'
                        : isLv
                        ? 'Ja ir atkarības vai abstinences risks, neatmet strauji bez ārsta uzraudzības.'
                        : 'If you face chemical dependency or withdrawal risk, do not attempt dangerous cold-turkey withdrawal without medical supervision.'}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-600 mt-1.5 shrink-0" />
                    <span>
                      <strong>
                        {isDe
                          ? 'Kein Therapie- oder Heilversprechen:'
                          : isLv
                          ? 'Nekādu dziedināšanas solījumu:'
                          : 'No healing or therapy claims:'}
                      </strong>{' '}
                      {isDe
                        ? 'Rooted ist ein Instrument zur Selbstführung und Reflexion. Es gibt keine Heilversprechen und ersetzt keine ärztliche oder psychotherapeutische Behandlung.'
                        : isLv
                        ? 'Rooted ir pašvadības instruments bez dziedināšanas solījumiem. Tas neaizstāj ārsta vai psihoterapeita palīdzību.'
                        : 'Rooted is a self-leadership compass with no healing promises. It does not replace medical or psychotherapeutic care.'}
                    </span>
                  </li>
                </ul>
              </div>

              {/* Datenschutz & Privatsphäre */}
              <div className="p-3.5 bg-white rounded-2xl border border-[#DDD6C8] space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-stone-800">
                  <Lock className="w-4 h-4 text-[#2E4736]" />
                  <span>{isDe ? 'Datenschutz & Gruppen-Grenzen' : isLv ? 'Privātums & Grupas robežas' : 'Privacy & Group Boundaries'}</span>
                </div>
                <ul className="space-y-1.5 text-xs text-stone-700 leading-relaxed">
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#2E4736] shrink-0 mt-0.5" />
                    <span>
                      <strong>{isDe ? 'Keine automatischen Posts & keine Skool-Pflicht:' : isLv ? 'Nav automātisku ierakstu un Skool spiediena:' : 'No automatic posts & no Skool obligation:'}</strong>{' '}
                      {isDe
                        ? 'Der tägliche Gruppen-Check-in findet einfach in der WhatsApp-Gruppe statt. Nichts wird von selbst an Skool geschickt. Ohne Anmeldung bleiben Notizen, Check-ins und Reflexionen auf diesem Gerät; mit Konto werden sie auf dem Supabase-Server in der EU (Frankfurt) synchronisiert (eigene API-Schlüssel bleiben lokal auf dem Gerät). Optionale KI-Impulse/Coach (OpenRouter, OpenAI) und Whisper-Transkription (Groq, OpenAI) senden Daten nur mit eigenem API-Schlüssel und Einwilligung; ohne Schlüssel bleiben Impulse lokal und Spracheingaben nutzen die Web Speech API des Browsers.'
                        : isLv
                        ? 'Ikdienas grupas čekins notiek WhatsApp grupā. Nekas pats netiek sūtīts uz Skool. Bez konta piezīmes un refleksijas paliek šajā ierīcē; ar kontu tās tiek sinhronizētas ES (Frankfurte), bet API atslēgas paliek lokāli ierīcē. Izvēles AI impulsi/koučs (OpenRouter, OpenAI) un Whisper transkripcija (Groq, OpenAI) datus sūta tikai ar savu API atslēgu un piekrišanu; bez atslēgas impulsi paliek lokāli un balss ievade izmanto pārlūka Web Speech API.'
                        : 'The daily group check-in takes place in the WhatsApp group. Nothing is sent to Skool automatically. Without an account, notes and reflections stay on this device; with an account, they sync in the EU (Frankfurt) while personal API keys stay local on this device. Optional AI impulses/coach (OpenRouter, OpenAI) and Whisper transcription (Groq, OpenAI) only send data if an API key is configured and consented to; without a key, impulses stay local and voice input uses the browser’s Web Speech API.'}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#2E4736] shrink-0 mt-0.5" />
                    <span>
                      <strong>
                        {isDe
                          ? 'Tiefe und Video sind freiwillig:'
                          : isLv
                          ? 'Dziļums un video ir brīvprātīgi:'
                          : 'Depth and video are voluntary:'}
                      </strong>{' '}
                      {isDe
                        ? 'Beim täglichen WhatsApp-Check-in entscheidest du selbst über Text, Sprache, Video oder Call sowie über die Tiefe deines Teilens.'
                        : isLv
                        ? 'Ikdienas WhatsApp čekinā tu pats izvēlies tekstu, balsi, video vai zvanu, kā arī dalīšanās dziļumu.'
                        : 'For the daily WhatsApp check-in, you freely choose between text, voice, video, or a live call, as well as the depth of what you share.'}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#2E4736] shrink-0 mt-0.5" />
                    <span>
                      <strong>{isDe ? 'Beim Start des Resets:' : isLv ? 'Uzsākot resetu:' : 'When the reset starts:'}</strong>{' '}
                      {isDe
                        ? 'Bestehende Routinen, Notizen und dein Profil werden dabei nicht gelöscht und nicht still überschrieben.'
                        : isLv
                        ? 'Esošās rutīnas, piezīmes un profils netiek izdzēsti un netiek klusi pārrakstīti.'
                        : 'Your existing routines, notes, and profile are not deleted and not silently overwritten.'}
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>
          </>
        )}

        {activeTab !== null && (
        <div className="px-5 py-3.5 bg-white/95 backdrop-blur-xs border-t border-[#DDD6C8] flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-[#DDD6C8] bg-white hover:bg-[#FAF7F2] text-xs font-semibold text-stone-700 transition-all cursor-pointer"
          >
            {t.btnClose}
          </button>

          {onOpenKickoff && (
            <button
              type="button"
              onClick={() => {
                handleClose();
                onOpenKickoff();
              }}
              className="px-4 py-2 rounded-xl bg-[#2E4736] hover:bg-[#203626] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
            >
              <Flame className="w-3.5 h-3.5 text-amber-300" />
              <span>{t.btnStart}</span>
            </button>
          )}
        </div>
        )}
      </div>
    </div>
    </RootedSheet>
  );
};

export default ResetGuidelinesModal;
