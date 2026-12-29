"use client";
import { useEffect, useRef } from "react";

export function Scene({
  name,
  paused = false,
}: {
  name: string;
  paused?: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const clock = useRef({ phase: 0, x: 0, y: 0 });
  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false,
      frame = 0,
      previous = 0;
    let { phase, x, y } = clock.current;
    let targetX = 0,
      targetY = 0;
    let drawScene: typeof import("./graphics").drawScene | undefined;
    const paint = () => {
      if (!drawScene || !visible) return;
      const moving = !paused && !reduce.matches;
      cancelAnimationFrame(frame);
      if (moving && visible && !document.hidden)
        frame = requestAnimationFrame(tick);
      ctx.setTransform(el.width / 600, 0, 0, el.height / 400, 0, 0);
      ctx.clearRect(0, 0, 600, 400);
      drawScene(ctx, name, phase, x, y);
    };
    function tick(now: number) {
      if (now - previous < 1000 / 30) {
        frame = requestAnimationFrame(tick);
        return;
      }
      phase += Math.min(55, now - previous) * 0.001;
      previous = now;
      x += (targetX - x) * 0.12;
      y += (targetY - y) * 0.12;
      paint();
    }
    let measure = 0;
    const size = new ResizeObserver(() => {
      cancelAnimationFrame(measure);
      measure = requestAnimationFrame(() => {
        el.width = Math.min(
          1500,
          Math.round(el.clientWidth * devicePixelRatio),
        );
        el.height = Math.round((el.width * 2) / 3);
        if (visible) paint();
      });
    });
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        if (drawScene) paint();
        else
          import("./graphics").then((m) => {
            drawScene = m.drawScene;
            paint();
          });
      } else cancelAnimationFrame(frame);
    });
    function move(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      const b = el.getBoundingClientRect();
      targetX = (e.clientX - b.left) / b.width - 0.5;
      targetY = (e.clientY - b.top) / b.height - 0.5;
    }
    function leave() {
      targetX = targetY = 0;
    }
    size.observe(el);
    io.observe(el);
    reduce.addEventListener("change", paint);
    document.addEventListener("visibilitychange", paint);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      visible = false;
      clock.current = { phase, x, y };
      cancelAnimationFrame(frame);
      cancelAnimationFrame(measure);
      size.disconnect();
      io.disconnect();
      reduce.removeEventListener("change", paint);
      document.removeEventListener("visibilitychange", paint);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [name, paused]);
  return (
    <canvas
      key={name}
      ref={canvas}
      width="600"
      height="400"
      className="scene"
      aria-hidden="true"
    />
  );
}
