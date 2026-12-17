import React, { Suspense, lazy, useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import { RootedLandingPage } from './components/RootedLandingPage';
import {
  detectInitialLandingLanguage,
  persistLandingLanguage,
} from './components/landing/landingCopy';
import type { LandingLanguage } from './components/landing/landingCopy';
import { hasStoredRootedState, loadRootedState } from './utils/storage';
import './index.css';

const AppPreview = import.meta.env.DEV ? lazy(() => import('./components/compassV2/AppPreview')) : null;
const App = lazy(() => import('./App'));

type AppEntryAction = {
  flow: 'signup' | 'login';
  language: LandingLanguage;
  explicitLanguage: boolean;
};

interface EntryHistoryState {
  rootedView: 'landing' | 'app';
  entryAction?: AppEntryAction;
}

const hasStoredState = hasStoredRootedState();
const storedState = loadRootedState();
const isFirstVisit =
  !storedState.hasCompletedOnboarding && !storedState.supabaseSettings?.userEmail;
const hasAuthCallback =
  new URLSearchParams(window.location.search).has('code') ||
  /access_token|refresh_token|error/.test(window.location.hash);
const preview = /^\/entdecken\/?$/.test(window.location.pathname);
const requestedLanguage = new URLSearchParams(window.location.search).get('lang');
const previewLanguage = requestedLanguage === 'en' || requestedLanguage === 'de' ? requestedLanguage : undefined;
const startsOnLanding =
  !hasAuthCallback && (preview ||
    (isFirstVisit && window.location.pathname !== '/app'));

if (startsOnLanding) {
  window.history.replaceState(
    { rootedView: 'landing' } satisfies EntryHistoryState,
    '',
    `${window.location.pathname}${window.location.search}${window.location.hash}`
  );
} else if (window.location.pathname === '/') {
  if (hasAuthCallback) {
    window.history.replaceState(
      { rootedView: 'app' } satisfies EntryHistoryState,
      '',
      `${window.location.pathname}${window.location.search}${window.location.hash}`
    );
  } else {
    window.history.replaceState(
      { rootedView: 'landing' } satisfies EntryHistoryState,
      '',
      '/'
    );
    window.history.pushState(
      { rootedView: 'app' } satisfies EntryHistoryState,
      '',
      '/app'
    );
  }
} else {
  window.history.replaceState(
    { rootedView: 'app' } satisfies EntryHistoryState,
    '',
    `${window.location.pathname}${window.location.search}${window.location.hash}`
  );
}

const AppEntryPoint: React.FC = () => {
  const [view, setView] = useState<'landing' | 'app'>(startsOnLanding ? 'landing' : 'app');
  const [entryAction, setEntryAction] = useState<AppEntryAction | null>(null);
  const [landingLanguage, setLandingLanguage] = useState<LandingLanguage>(() =>
    previewLanguage ??
      detectInitialLandingLanguage(hasStoredState ? storedState.language : undefined)
  );
  const [hasExplicitLanguage, setHasExplicitLanguage] = useState(!!previewLanguage);

  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      const state = event.state as EntryHistoryState | null;
      if (state?.rootedView === 'landing') {
        const latestState = loadRootedState();
        setLandingLanguage(
          detectInitialLandingLanguage(
            hasStoredRootedState() ? latestState.language : undefined
          )
        );
        setHasExplicitLanguage(false);
        setEntryAction(null);
        setView('landing');
        return;
      }

      setEntryAction(state?.rootedView === 'app' ? state.entryAction || null : null);
      setView('app');
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const enterApp = (flow: AppEntryAction['flow'], language: LandingLanguage) => {
    const action = { flow, language, explicitLanguage: hasExplicitLanguage };
    persistLandingLanguage(language);
    window.history.pushState(
      { rootedView: 'app', entryAction: action } satisfies EntryHistoryState,
      '',
      '/app'
    );
    setEntryAction(action);
    setView('app');
  };

  return view === 'landing' ? (
    <RootedLandingPage
      returning={!isFirstVisit}
      initialLanguage={landingLanguage}
      onLanguageChange={(language) => {
        setLandingLanguage(language);
        const url = new URL(window.location.href);
        if (url.searchParams.has('lang')) {
          url.searchParams.set('lang', language);
          window.history.replaceState(window.history.state, '', url);
        }
        setHasExplicitLanguage(true);
      }}
      onCreateAccount={(language) => enterApp('signup', language)}
      onSignIn={(language) => enterApp('login', language)}
    />
  ) : (
    <Suspense
      fallback={
        <div
          aria-busy="true"
          className="min-h-screen"
          style={{ backgroundColor: 'var(--bg-app)' }}
        />
      }
    >
      <App initialEntry={entryAction || undefined} initialLanguage={previewLanguage ?? (hasStoredState ? undefined : landingLanguage)}/>
    </Suspense>
  );
};

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {AppPreview && new URLSearchParams(location.search).get('week') === 'preview'
      ? <Suspense fallback={null}><AppPreview/></Suspense> : <AppEntryPoint />}
  </React.StrictMode>
);

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}
