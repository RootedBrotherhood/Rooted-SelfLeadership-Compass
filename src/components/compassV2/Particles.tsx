import { useEffect, useRef } from 'react';

// A tilted, slowly turning cloud with a hollow centre for the timer.
// Cache the glow textures so the animation does no per-particle allocation.
function mote(color: string) {
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 32;
  const c = sprite.getContext('2d')!;
  const g = c.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, '#fffce7');
  g.addColorStop(.24, color + 'ee');
  g.addColorStop(.45, color + '55');
  g.addColorStop(1, color + '00');
  c.fillStyle = g;
  c.fillRect(0, 0, 32, 32);
  return sprite;
}

export function Particles({ paused }: { paused: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const elapsed = useRef(0);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || typeof CanvasRenderingContext2D === 'undefined') return;
    const c = canvas.getContext('2d');
    if (!c) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const colors = [mote('#ffcd75'), mote('#b0ecec'), mote('#ffe4ad')];
    const tau = Math.PI * 2;
    const dots = Array.from({ length: 3400 }, (_, i) => {
      const seed = ((i * 1979) % 3421) / 3421;
      const band = i % 7;
      const a = i * 2.399963;
      return {
        angle: a, band, z: Math.sin(i * 42.51),
        radius: .83 + .23 * seed * seed,
        speed: (band % 2 ? .043 : -.033) * (1 + seed * .3),
        size: 1.2 + 1.95 * (Math.cos(i * 37) + 1),
        color: colors[band === 3 || band === 5 ? 1 : band % 2 ? 0 : 2],
      };
    });
    let frameId = 0, last = 0, width = 0, height = 0;
    function frame(ms: number) {
      if (!c || !canvas || document.hidden) return;
      if (!paused && !reduce.matches) frameId = requestAnimationFrame(frame);
      if (last && ms - last < 32) return;
      if (last) elapsed.current += Math.min(60, ms - last) / 1000;
      last = ms;
      const t = elapsed.current, pulse = Math.sin(t * tau / 11);
      const centre = height / 2;
      const unit = Math.min(width, height) * .405;
      const size = Math.max(.85, unit / 330);
      c.clearRect(0, 0, width, height);
      c.globalCompositeOperation = 'lighter';
      const count = width < 600 ? 2100 : 3400;
      for (let i = 0; i < count; i++) {
        const d = dots[i];
        const a = d.angle + d.speed * t;
        const depth = Math.sin(a * 2 + d.band * .94 + t * .19);
        const ripple = Math.sin(3 * a + d.band * .9 + t * .35) * .09 + Math.cos(5 * a - t * .2) * .035;
        const r = unit * (d.radius + ripple + .048 * pulse + .06 * depth);
        const x = width / 2 + Math.cos(a) * r;
        const y = centre + Math.sin(a) * r * (.93 + .07 * d.z);
        const s = size * d.size * (1.07 + depth * .38);
        c.globalAlpha = .38 + .18 * depth + .14 * Math.sin(d.angle * 18 + t * .83);
        c.drawImage(d.color, x - s/2, y - s/2, s, s);
      }
    }
    function reset() {
      if (!canvas || !c) return;
      cancelAnimationFrame(frameId);
      last = 0;
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
      frame(0);
    }
    const observer = new ResizeObserver(reset);
    observer.observe(canvas);
    document.addEventListener('visibilitychange', reset);
    reduce.addEventListener('change', reset);
    reset();
    return () => {
      cancelAnimationFrame(frameId);
      observer.disconnect();
      document.removeEventListener('visibilitychange', reset);
      reduce.removeEventListener('change', reset);
    };
  }, [paused]);
  return <canvas aria-hidden="true" ref={ref} className="particles"/>;
}
