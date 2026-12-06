import { useCallback, useEffect, useRef } from 'react';
import {
  Alignment,
  EventType,
  Fit,
  Layout,
  RuntimeLoader,
} from '@rive-app/canvas';
import riveWasmUrl from '@rive-app/canvas/rive.wasm?url';
import {
  useRive,
  useViewModelInstanceBoolean,
  useViewModelInstanceNumber,
} from '@rive-app/react-canvas';

const treeLayout = new Layout({ fit: Fit.Contain, alignment: Alignment.Center });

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

/**
 * The canvas stays under the static painting until the runtime has drawn
 * a frame. A black loading surface or a "RIVE" label is never added here.
 * A watermark drawn by the runtime itself can remain.
 */
export default function RiveTree({ growth, wind, rootsActive, crownActive, onReady, onFail }: Props) {
  ensureWasm();
  const readyRef = useRef(onReady);
  const failRef = useRef(onFail);
  readyRef.current = onReady;
  failRef.current = onFail;
  const revealed = useRef(false);
  const handleFail = useCallback(() => failRef.current(), []);

  const { rive, RiveComponent } = useRive(
    {
      src: '/assets/lebensbaum-waldgruen.riv',
      artboard: 'Lebensbaum',
      stateMachines: 'Tree',
      autoplay: true,
      autoBind: true,
      layout: treeLayout,
      onLoadError: handleFail,
      onRiveReady: (instance) => {
        instance.resizeDrawingSurfaceToCanvas();
        const reveal = () => {
          if (revealed.current) return;
          revealed.current = true;
          instance.off(EventType.Draw, reveal);
          readyRef.current();
        };
        instance.on(EventType.Draw, reveal);
      },
    },
    { shouldResizeCanvasToContainer: true },
  );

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

  useEffect(() => {
    if (!rive) return;
    const resize = () => rive.resizeDrawingSurfaceToCanvas();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [rive]);

  return (
    <RiveComponent
      style={{ width: '100%', height: '100%', background: 'transparent', display: 'block' }}
    />
  );
}
