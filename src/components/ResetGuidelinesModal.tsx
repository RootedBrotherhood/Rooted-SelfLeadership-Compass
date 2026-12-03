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
} from 'lucide-react';
import { Language } from '../types';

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
  const [activeTab, setActiveTab] = useState<'framework' | 'standards' | 'safety'>('framework');

  if (!isOpen) return null;

  const isDe = language === 'de';
  const isLv = language === 'lv';

  const t = {
    modalTitle: isDe
      ? 'Reset verstehen & Richtlinien'
      : isLv
      ? 'Izprast Reset & Vadlīnijas'
      : 'Understanding Reset & Guidelines',
    subtitle: isDe
      ? 'Bestätigter Rahmen, Zeitmodell & Schutzgrenzen'
      : isLv
      ? 'Apstiprinātais rāmis, laika modelis un aizsardzības robežas'
      : 'Confirmed framework, time model & safety boundaries',
    tabFramework: isDe ? '1. Zeitmodell & Gruppe' : isLv ? '1. Laika modelis & Grupa' : '1. Time Model & Group',
    tabStandards: isDe ? '2. Lasses Standards & Plan' : isLv ? '2. Lasses standarti & Plāns' : '2. Lasse’s Standards & Plan',
    tabSafety: isDe ? '3. Schutz & Gesundheit' : isLv ? '3. Drošība & Veselība' : '3. Safety & Health Boundaries',
    btnClose: isDe ? 'Schließen' : isLv ? 'Aizvērt' : 'Close',
    btnStart: isDe ? 'Zum Reset-Setup' : isLv ? 'Uz Reset iestatīšanu' : 'Open Reset Setup',
  };

  return (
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
                  {t.modalTitle}
                </span>
                <span className="text-[10px] font-semibold text-[#2E4736] bg-[#EAF0EB] px-2 py-0.5 rounded-full border border-[#BFD4C3]">
                  {isDe ? 'Bestätigt' : isLv ? 'Apstiprināts' : 'Verified'}
                </span>
              </div>
              <p className="text-[11px] text-[#556358]">{t.subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-[#EDE8DE] transition-colors cursor-pointer"
            title={t.btnClose}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1.5 px-4 pt-3 pb-1 border-b border-[#DDD6C8]/60 bg-[#FAF7F2] shrink-0 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('framework')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 shrink-0 ${
              activeTab === 'framework'
                ? 'bg-[#2E4736] text-white shadow-xs'
                : 'bg-white text-stone-600 hover:text-stone-900 border border-[#DDD6C8]/80'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>{t.tabFramework}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('standards')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 shrink-0 ${
              activeTab === 'standards'
                ? 'bg-[#2E4736] text-white shadow-xs'
                : 'bg-white text-stone-600 hover:text-stone-900 border border-[#DDD6C8]/80'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>{t.tabStandards}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('safety')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 shrink-0 ${
              activeTab === 'safety'
                ? 'bg-[#2E4736] text-white shadow-xs'
                : 'bg-white text-stone-600 hover:text-stone-900 border border-[#DDD6C8]/80'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>{t.tabSafety}</span>
          </button>
        </div>

        {/* Tab Content */}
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
                    ? 'Alle Teilnehmenden sind in einem gemeinsamen Container. Es gibt keine künstlich getrennten Reset-Gruppen. Jeder kann Lasses Standards als Vorlage übernehmen oder den Plan an die eigene Lebensrealität anpassen.'
                    : isLv
                    ? 'Visi dalībnieki ir vienā kopīgā telpā. Nav mākslīgi atdalītu grupu. Ikviens var izmantot Lasses standartus vai pielāgot plānu savai situācijai.'
                    : 'All participants share one united container. There are no artificially separated reset cohorts. Everyone can adopt Lasse’s standards or adapt the framework to their personal life situation.'}
                </p>
              </div>

              {/* Wochen-Struktur */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-600 px-1">
                  {isDe ? 'Das 2-Wochen-Zeitmodell' : isLv ? '2 nedēļu laika modelis' : 'The 2-Week Time Model'}
                </h4>

                <div className="p-3.5 bg-white rounded-2xl border border-[#DDD6C8] flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-emerald-50 text-[#2E4736] shrink-0 mt-0.5">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#1C261F]">
                        {isDe ? 'Montag bis Freitag (10 aktive Tage)' : isLv ? 'Pirmdiena līdz piektdiena (10 aktīvas dienas)' : 'Monday to Friday (10 active days)'}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-600 leading-relaxed">
                      {isDe
                        ? 'Zehn aktive Reset-Tage verteilt auf zwei Arbeitswochen. An jedem aktiven Tag gibt es einen gemeinsamen Check-in in der Gruppe (Text, Sprachnachricht oder kurzes Video nach eigener Wahl – absolut keine Pflicht zu intimen Details).'
                        : isLv
                        ? 'Desmit aktīvas dienas divu darba nedēļu laikā. Katru dienu kopīgs čekins grupā (teksts, balss ziņa vai video pēc izvēles — bez pienākuma atklāt intīmas detaļas).'
                        : 'Ten active reset days across two working weeks. Every active day includes a group check-in (text, voice note or video at your choice — zero requirement for intimate details).'}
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
                        ? 'Morgens darf jeder eine persönliche Verzichtsregel wählen und sie für Samstag bewusst lockern. Die Wahl wird vertraulich innerhalb der Brotherhood geteilt, nicht öffentlich nach außen.'
                        : isLv
                        ? 'No rīta ikviens drīkst izvēlēties vienu atturības noteikumu un to sestdienai atslābināt. Izvēle tiek konfidenciāli dalīta Brotherhood iekšienē.'
                        : 'In the morning, everyone may choose one personal abstinence rule to loosen for Saturday. This choice is shared confidentially within the Brotherhood.'}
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
                        {isDe ? 'Sonntag: Ruhe & Männerkreis' : isLv ? 'Svētdiena: Miers & Vīru aplis' : 'Sunday: Stillness & Men’s Circle'}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-600 leading-relaxed">
                      {isDe
                        ? 'Die persönlichen Verzichtsregeln gelten sonntags wieder. Tägliche Routinen sind freiwillig. Sonntagabend findet der Online-Männerkreis statt; Selbstreflexion ist empfohlen.'
                        : isLv
                        ? 'Personīgie atturības noteikumi svētdien atkal ir spēkā. Rutīnas ir brīvprātīgas. Svētdienas vakarā notiek tiešsaistes vīru aplis.'
                        : 'Personal abstinence rules apply again on Sunday. Daily routines remain voluntary. Sunday evening hosts the online Men’s Circle & self-reflection.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Transparenz-Notiz zu offenen Planungsideen */}
              <div className="p-3 rounded-xl bg-stone-100/80 border border-stone-200 text-[11px] text-stone-600 space-y-1">
                <span className="font-bold text-stone-800 block">
                  {isDe ? 'Planungsidee (in Abstimmung):' : isLv ? 'Plānošanas ideja:' : 'Planning Note (in alignment):'}
                </span>
                <p>
                  {isDe
                    ? 'Sonntagabend als gemeinsamer Auftakt (Tag 0 im Männerkreis); Montag beginnt Tag 1. So verteilen sich die 10 aktiven Tage sauber auf Mo–Fr über zwei Wochen.'
                    : isLv
                    ? 'Svētdienas vakars kā kopīgs ievads (Diena 0); pirmdienā sākas Diena 1.'
                    : 'Sunday evening as unified kickoff (Day 0); Monday starts Day 1. This cleanly maps the 10 active days to Mon–Fri across two weeks.'}
                </p>
              </div>
            </div>
          )}

          {/* TAB 2: LASSES STANDARDS VS EIGENER PLAN */}
          {activeTab === 'standards' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="p-3.5 bg-white rounded-2xl border border-[#DDD6C8] space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-900">
                  <Flame className="w-4 h-4 text-amber-700" />
                  <span>{isDe ? 'Lasses bewährte Standards' : isLv ? 'Lasses pārbaudītie standarti' : 'Lasse’s Proven Standards'}</span>
                </div>
                <p className="text-xs text-stone-700 leading-relaxed">
                  {isDe
                    ? 'Diese Kernstandards bilden Lasses persönliche Vorlage für den 10-Tage Reset. Sie sind eine klare Empfehlung und Orientierung, kein starres Diktat:'
                    : isLv
                    ? 'Šie pamatstandarti veido Lasses personīgo šablonu 10 dienu resetam:'
                    : 'These core standards represent Lasse’s personal template for the 10-Day Reset. They serve as a clear compass, not an inflexible dogma:'}
                </p>

                <ul className="space-y-2 pt-1 text-xs text-stone-800">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#2E4736] shrink-0 mt-0.5" />
                    <div>
                      <strong>
                        {isDe ? 'Stille & Meditation:' : isLv ? 'Klusums un meditācija:' : 'Stillness & Meditation:'}
                      </strong>{' '}
                      {isDe
                        ? 'Morgens und abends je 15 Minuten bewusste Stille.'
                        : isLv
                        ? 'No rīta un vakarā pa 15 minūtēm apzināta klusuma.'
                        : '15 minutes of stillness morning and evening.'}
                    </div>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#2E4736] shrink-0 mt-0.5" />
                    <div>
                      <strong>
                        {isDe ? 'Morgenseiten:' : isLv ? 'Rīta lappuses:' : 'Morning Pages:'}
                      </strong>{' '}
                      {isDe
                        ? 'Morgens 3 unzensierte Seiten handschriftlich oder frei im Freitext schreiben.'
                        : isLv
                        ? 'No rīta uzraksti 3 necenzētas lappuses ar brīvu domu plūsmu.'
                        : 'Write 3 uncensored pages stream-of-consciousness every morning.'}
                    </div>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#2E4736] shrink-0 mt-0.5" />
                    <div>
                      <strong>
                        {isDe
                          ? 'Bewusste Abstinenz:'
                          : isLv
                          ? 'Apzināta atturība:'
                          : 'Clean Shield (conscious abstinence):'}
                      </strong>{' '}
                      {isDe
                        ? 'Klarer Verzicht auf gewählte Laster und Ablenkungen (z. B. Alkohol, Reizüberflutung, Pornografie).'
                        : isLv
                        ? 'Apzināta atturība no izvēlētām novirzēm (piemēram, alkohols, pārmērīgi stimuli, pornogrāfija).'
                        : 'Conscious fast from selected distractions (e.g. alcohol, dopamine traps, pornography).'}
                    </div>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#2E4736] shrink-0 mt-0.5" />
                    <div>
                      <strong>
                        {isDe
                          ? 'Tagesimpuls & Abend-Reflexion:'
                          : isLv
                          ? 'Dienas impulss un vakara refleksija:'
                          : 'Daily Impulse & Review:'}
                      </strong>{' '}
                      {isDe
                        ? 'Morgendlicher Fokusimpuls und ein 90-Sekunden-Tagesabschluss im Tages-Cockpit.'
                        : isLv
                        ? 'Rīta fokusa impulss un 90 sekunžu vakara noslēgums dienas kabīnē.'
                        : 'Morning focus impulse and 90-second evening review in the cockpit.'}
                    </div>
                  </li>
                  <li className="flex items-start gap-2 text-stone-600">
                    <CheckCircle2 className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <div>
                      <strong>
                        {isDe ? 'Stufe 2 (vertieft):' : isLv ? '2. līmenis (dziļāks):' : 'Level 2 (deepened):'}
                      </strong>{' '}
                      {isDe
                        ? 'Zusätzlich 60 Sekunden kaltes Wasser (Dusche oder Gesicht), 60 Minuten vor dem Schlaf ohne Bildschirm, kein raffinierter Zucker.'
                        : isLv
                        ? 'Papildus 60 sekundes auksta ūdens, 60 minūtes pirms miega bez ekrāna, bez rafinēta cukura.'
                        : 'Additionally 60 seconds of cold water, 60 minutes screen-free before sleep, no refined sugar.'}
                    </div>
                  </li>
                </ul>
              </div>

              {/* Individuelle Anpassung */}
              <div className="p-3.5 bg-emerald-50/70 rounded-2xl border border-emerald-200/80 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-900">
                  <HeartHandshake className="w-4 h-4 text-emerald-700" />
                  <span>{isDe ? 'Dein persönlicher Plan' : isLv ? 'Tavs personīgais plāns' : 'Your Personal Adapted Plan'}</span>
                </div>
                <p className="text-xs text-emerald-950 leading-relaxed">
                  {isDe
                    ? 'Du kannst jederzeit Routinen hinzufügen, abwählen oder an deine familiären und beruflichen Anforderungen anpassen. Der Reset unterstützt deine Selbstführung – nicht deinen Perfektionismus.'
                    : isLv
                    ? 'Jebkurā laikā vari pievienot vai noņemt rutīnas. Resets stiprina tavu pašvadību, nevis perfekcionismu.'
                    : 'You can add, deselect, or adapt routines at any time to match your reality. The reset strengthens your grounded self-leadership — never perfectionism.'}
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
                          ? 'Kein abrupter Entzug:'
                          : isLv
                          ? 'Nekāda strauja atmešana:'
                          : 'No unsupervised withdrawal:'}
                      </strong>{' '}
                      {isDe
                        ? 'Bei möglicher Substanzabhängigkeit oder körperlicher Entzugsgefahr kein abrupter Verzicht ohne ärztliche Begleitung.'
                        : isLv
                        ? 'Ja ir atkarības vai abstinences risks, neatmet strauji bez ārsta uzraudzības.'
                        : 'If you face chemical dependency or withdrawal risk, do not cease abruptly without medical supervision.'}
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
                          : 'No medical claims:'}
                      </strong>{' '}
                      {isDe
                        ? 'Rooted ist ein Instrument zur Selbstführung und Reflexion. Es ersetzt keine ärztliche oder psychotherapeutische Behandlung.'
                        : isLv
                        ? 'Rooted ir pašvadības instruments. Tas neaizstāj ārsta vai psihoterapeita palīdzību.'
                        : 'Rooted is a self-leadership compass. It does not replace medical or psychological treatment.'}
                    </span>
                  </li>
                </ul>
              </div>

              {/* Datenschutz & Privatsphäre */}
              <div className="p-3.5 bg-white rounded-2xl border border-[#DDD6C8] space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-stone-800">
                  <Lock className="w-4 h-4 text-[#2E4736]" />
                  <span>{isDe ? 'Datenschutz & Brotherhood-Grenzen' : isLv ? 'Privātums & Brālības robežas' : 'Privacy & Brotherhood Boundaries'}</span>
                </div>
                <ul className="space-y-1.5 text-xs text-stone-700 leading-relaxed">
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#2E4736] shrink-0 mt-0.5" />
                    <span>
                      <strong>{isDe ? 'Keine automatischen Posts:' : isLv ? 'Nav automātisku ierakstu:' : 'No automatic posts:'}</strong>{' '}
                      {isDe
                        ? 'Nichts wird von selbst an Skool geschickt. Ohne Anmeldung bleiben Notizen, Check-ins und Reflexionen auf diesem Gerät. Mit Konto wird der App-Stand auf den Supabase-Server in der EU (Frankfurt) synchronisiert.'
                        : isLv
                        ? 'Nekas pats netiek sūtīts uz Skool. Bez konta piezīmes, dienas atzīmes un refleksijas paliek šajā ierīcē. Ar kontu lietotnes stāvoklis tiek sinhronizēts ar Supabase serveri ES (Frankfurte).'
                        : 'Nothing is sent to Skool on its own. Without an account, notes, check-ins, and reflections stay on this device. With an account, the app state syncs to the Supabase server in the EU (Frankfurt).'}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#2E4736] shrink-0 mt-0.5" />
                    <span>
                      <strong>
                        {isDe
                          ? 'Freiwilligkeit und kein Videozwang:'
                          : isLv
                          ? 'Brīvprātība, bez video pienākuma:'
                          : 'Voluntary sharing, no video pressure:'}
                      </strong>{' '}
                      {isDe
                        ? 'Das Teilen in der Brotherhood ist stets freiwillig. Ob Text, Audio oder Video – du setzt deine persönlichen Grenzen.'
                        : isLv
                        ? 'Dalīšanās Brotherhood ir vienmēr brīvprātīga. Teksts, audio vai video — tu nosaki savas robežas.'
                        : 'Sharing within the Brotherhood is always voluntary. Text, audio, or video — your boundaries are respected.'}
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

        {/* Footer */}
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
                onClose();
                onOpenKickoff();
              }}
              className="px-4 py-2 rounded-xl bg-[#2E4736] hover:bg-[#203626] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
            >
              <Flame className="w-3.5 h-3.5 text-amber-300" />
              <span>{t.btnStart}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResetGuidelinesModal;
