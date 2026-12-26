import { useEffect, useRef } from 'react';
import { makeRenderer, paint } from './render';
import type { Snapshot } from './experiment';

export function Field({ data }: { data: Snapshot }) {
  const bg = useRef<HTMLCanvasElement>(null);
  const fg = useRef<HTMLCanvasElement>(null);
  const update = useRef<((s: Snapshot) => void) | null>(null);
  useEffect(() => {
    const layer = fg.current!,
      surface = bg.current!;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let gpu: Awaited<ReturnType<typeof makeRenderer>> = null;
    let done = false,
      frame = 0,
      active = data,
      phase = active.phase;
    const draw = () => {
      gpu?.draw(phase);
      paint(layer, active, phase, !gpu);
    };
    const size = () => {
      const w = layer.clientWidth,
        h = layer.clientHeight,
        dpr = Math.min(2, devicePixelRatio || 1);
      if (!w || !h) return;
      layer.width = w * dpr;
      layer.height = h * dpr;
      gpu?.size(w, h, dpr);
      draw();
    };
    const observer = new ResizeObserver(size);
    observer.observe(layer);
    size();
    makeRenderer(surface)
      .then((next) => {
        if (done) {
          next?.dispose();
          return;
        }
        gpu = next;
        size();
      })
      .catch(() => {
        if (!done) size();
      });
    update.current = (next) => {
      cancelAnimationFrame(frame);
      active = next;
      const before = phase,
        start = performance.now();
      function tick(time: number) {
        const f = motion.matches ? 1 : Math.min(1, Math.max(0, (time - start) / 1750));
        phase = before + (active.phase - before) * f * f * (3 - 2 * f);
        draw();
        if (f < 1) frame = requestAnimationFrame(tick);
      }
      if (phase === active.phase) draw();
      else frame = requestAnimationFrame(tick);
    };
    return () => {
      done = true;
      update.current = null;
      observer.disconnect();
      cancelAnimationFrame(frame);
      gpu?.dispose();
    };
  }, []);
  useEffect(() => {
    update.current?.(data);
  }, [data]);
  return (
    <div
      className="field"
      role="img"
      aria-label={
        data.turns.length +
        ' spoken turns and ' +
        data.threads.length +
        ' links from repeated words.'
      }
    >
      <canvas ref={bg} />
      <canvas ref={fg} />
    </div>
  );
}
