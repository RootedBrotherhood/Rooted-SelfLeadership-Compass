import { useCallback, useEffect, useRef } from 'react';
import { RuntimeLoader } from '@rive-app/canvas';
import riveWasmUrl from '@rive-app/canvas/rive.wasm?url';
import {
  useRive,
  useViewModelInstanceBoolean,
  useViewModelInstanceNumber,
} from '@rive-app/react-canvas';

let wasmConfigured = false;
function ensureWasm() {
  if (wasmConfigured) return;
  RuntimeLoader.setWasmUrl(riveWasmUrl);
  wasmConfigured = true;
}

type Props = {
  growth: number;
  wind: boolean;
  rootsActive: boolean;
  crownActive: boolean;
  onReady: () => void;
  onFail: () => void;
};

/** Lazy-loaded. The painting stays visible if this never becomes ready. */
export default function RiveTree({ growth, wind, rootsActive, crownActive, onReady, onFail }: Props) {
  ensureWasm();
  const readyRef = useRef(onReady);
  const failRef = useRef(onFail);
  readyRef.current = onReady;
  failRef.current = onFail;
  const handleLoad = useCallback(() => readyRef.current(), []);
  const handleFail = useCallback(() => failRef.current(), []);

  const { rive, RiveComponent } = useRive({
    src: '/assets/lebensbaum-waldgruen.riv',
    artboard: 'Lebensbaum',
    stateMachines: 'Tree',
    autoplay: true,
    autoBind: true,
    onLoad: handleLoad,
    onLoadError: handleFail,
  });

  const viewModel = rive?.viewModelInstance ?? null;
  const growthInput = useViewModelInstanceNumber('growth', viewModel);
  const windInput = useViewModelInstanceBoolean('wind', viewModel);
  const rootsInput = useViewModelInstanceBoolean('rootsActive', viewModel);
  const crownInput = useViewModelInstanceBoolean('crownActive', viewModel);

  useEffect(() => {
    growthInput.setValue(Math.max(0, Math.min(100, growth)));
  }, [growth, growthInput]);
  useEffect(() => {
    windInput.setValue(wind);
  }, [wind, windInput]);
  useEffect(() => {
    rootsInput.setValue(rootsActive);
  }, [rootsActive, rootsInput]);
  useEffect(() => {
    crownInput.setValue(crownActive);
  }, [crownActive, crownInput]);

  return <RiveComponent />;
}
