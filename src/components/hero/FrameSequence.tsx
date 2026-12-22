"use client";
import { useEffect, useRef } from "react";
import { mountCanvasCloud } from "./canvasCloud";

const last = 241;
const pad = (n: number) => String(n).padStart(3, "0");

type Cloud = ReturnType<typeof import("./cloud").mountCloud>;

type Frame = ImageBitmap | HTMLImageElement;
function release(frame: Frame) {
  if ("close" in frame) frame.close();
}

async function decode(blob: Blob): Promise<Frame> {
  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(blob);
    } catch {
      // Some Android decoders only support WebP through the image element.
    }
  }
  const image = new Image();
  image.src = URL.createObjectURL(blob);
  try {
    await image.decode();
    return image;
  } finally {
    URL.revokeObjectURL(image.src);
  }
}

function play(
  canvas: HTMLCanvasElement,
  small: boolean,
  field: HTMLDivElement,
  saveData: boolean,
) {
  const windowSlot = document.querySelector<HTMLElement>(".bio-window")!;
  let cloud: Cloud;
  let enabled = false;
  let covered = false;
  let generation = 0;
  const surface = canvas.getContext("2d", { alpha: false });
  if (!surface) return;
  const context = surface;
  const size = small ? "small" : "large";
  const radius = saveData ? 0 : small ? 4 : 6;
  const cache = new Map<number, Frame>();
  const pending = new Map<number, AbortController>();
  const failed = new Set<number>();
  let current = 0,
    target = 1,
    direction = 1,
    request = 0,
    closed = false;
  const label = document.querySelector("[data-frame-label]");
  canvas.width = small ? 896 : 1600;
  canvas.height = (canvas.width * 9) / 16;
  // Prioritize the visible frame. A short trail keeps reversals responsive.
  function order() {
    const list = [target];
    for (let delta = 1; delta <= radius; delta++) {
      list.push(target + delta * direction);
      if (delta <= radius - 2) list.push(target - delta * direction);
    }
    return list.filter((n) => n >= 1 && n <= last);
  }
  // Use the same fractional frame for the visible film and particle colors.
  function paint(ctx: CanvasRenderingContext2D) {
    const { width, height } = ctx.canvas;
    const lower = Math.floor(current);
    const a = cache.get(lower),
      b = cache.get(lower + 1);
    if (!a || (lower !== current && !b)) {
      ctx.drawImage(canvas, 0, 0, width, height);
      return;
    }
    ctx.drawImage(a, 0, 0, width, height);
    if (b && lower !== current) {
      ctx.globalAlpha = current - lower;
      ctx.drawImage(b, 0, 0, width, height);
      ctx.globalAlpha = 1;
    }
  }
  function draw(position: number) {
    const wanted = order();
    const lower = Math.floor(position);
    // Do not overshoot a missing frame and then snap back when it loads.
    const nearest = wanted.find(
      (n) =>
        cache.has(n) && (!current || (n - target) * (current - target) >= 0),
    );
    const next = cache.has(lower) && cache.has(lower + 1) ? position : nearest;
    if (
      next &&
      (!current || Math.abs(next - position) < Math.abs(current - position))
    ) {
      current = next;
      paint(context);
      const value = pad(Math.round(current));
      if (canvas.dataset.frame !== value) {
        canvas.dataset.frame = value;
        if (label) label.textContent = value;
      }
    }
    for (const [n, bitmap] of cache) {
      if (!wanted.includes(n)) {
        cache.delete(n);
        release(bitmap);
      }
    }
    for (const [n, controller] of pending) {
      if (Math.abs(n - target) > Math.max(12, radius * 2)) controller.abort();
    }
    for (const n of wanted) {
      if (pending.size >= (saveData ? 2 : 4)) break;
      if (cache.has(n) || pending.has(n) || failed.has(n)) continue;
      const controller = new AbortController();
      pending.set(n, controller);
      void load(n, controller.signal);
    }
  }
  async function load(n: number, signal: AbortSignal) {
    try {
      const response = await fetch(`/sequence/${size}/${pad(n)}.webp`, {
        signal,
        cache: "force-cache",
      });
      if (!response.ok) throw new Error("Missing frame");
      const bitmap = await decode(await response.blob());
      if (closed || signal.aborted) release(bitmap);
      else cache.set(n, bitmap);
    } catch {
      if (!signal.aborted) failed.add(n);
    } finally {
      pending.delete(n);
      schedule();
    }
  }
  let renderedY: number | undefined,
    previousTime = 0,
    frameMs = 1000 / 60;
  function update(now: number) {
    request = 0;
    if (closed || covered || document.hidden) return;
    const height = window.innerHeight;
    const max = Math.max(1, document.documentElement.scrollHeight - height);
    const y = Math.min(max, Math.max(0, window.scrollY));
    const slot = windowSlot.getBoundingClientRect();
    const center = slot.top + window.scrollY + (slot.height - height) / 2;
    // A short, time-based filter smooths trackpad and touch steps. No stored
    // velocity pushes the background forward when a visitor reverses.
    // Estimate refresh cadence across several paints so a single slow
    // frame doesn't make the next one skip a large part of the dissolve.
    const elapsed = now - previousTime;
    if (elapsed > 0 && elapsed < 50) frameMs += (elapsed - frameMs) / 12;
    previousTime = now;
    if (
      renderedY === undefined ||
      !cloud ||
      Math.abs(y - renderedY) > 2 * height ||
      (y > center + height && renderedY > center + height)
    ) {
      renderedY = y;
    } else {
      renderedY += (y - renderedY) * (1 - Math.exp(-frameMs / 38));
      if (Math.abs(y - renderedY) < 0.5) renderedY = y;
    }
    if (renderedY !== y) schedule();
    const distance = (center - renderedY) / height;
    const x = Math.max(
      0,
      1 - Math.max(0, Math.abs(distance) - 0.11) / (distance > 0 ? 1.3 : 0.68),
    );
    // Ease the two ends, leaving a longer steady travel through the middle.
    const blend =
      x < 0.2
        ? (x * x) / 0.32
        : x > 0.8
          ? 1 - ((1 - x) * (1 - x)) / 0.32
          : (x - 0.1) / 0.8;
    const position = 1 + (last - 1) * Math.min(1, renderedY / max);
    // Data Saver requests only the current small frame, without prefetch.
    const next = saveData
      ? 1 + 4 * Math.round((position - 1) / 4)
      : Math.round(position);
    if (next !== target) {
      direction = Math.sign(next - target);
      failed.clear();
    }
    target = next;
    draw(
      !saveData && cloud && distance > -1 && distance < 1.6 ? position : target,
    );
    if (current) cloud?.update(now, blend, current, paint);
  }
  function schedule() {
    if (!closed && !request && !document.hidden && !covered)
      request = requestAnimationFrame(update);
  }
  const resize = new ResizeObserver(schedule);
  resize.observe(document.body);
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  function visibility() {
    covered = !!document.querySelector(".portfolio > [inert],dialog[open]");
    if (document.hidden || covered) {
      cancelAnimationFrame(request);
      request = 0;
      renderedY = undefined;
    } else schedule();
  }
  document.addEventListener("visibilitychange", visibility);
  const blockers = new MutationObserver(visibility);
  blockers.observe(document.body, {
    attributes: true,
    subtree: true,
    attributeFilter: ["open", "inert"],
  });
  visibility();
  function setParticles(value: boolean) {
    if (value === enabled) return;
    enabled = value;
    const id = ++generation;
    if (!value) {
      cloud?.dispose();
      cloud = undefined;
      return;
    }
    function startCanvasCloud() {
      if (closed || id !== generation) return;
      cloud?.dispose();
      cloud = mountCanvasCloud(field, canvas, windowSlot, schedule);
      schedule();
    }
    if (saveData || (small && matchMedia("(pointer: coarse)").matches)) {
      startCanvasCloud();
      return;
    }
    void import("./cloud")
      .then(({ mountCloud }) => {
        if (closed || id !== generation) return;
        cloud = mountCloud(field, canvas, small, schedule);
        if (!cloud) startCanvasCloud();
        else schedule();
      })
      .catch(startCanvasCloud);
  }
  return {
    setParticles,
    dispose() {
      blockers.disconnect();
      cloud?.dispose();
      closed = true;
      cancelAnimationFrame(request);
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      document.removeEventListener("visibilitychange", visibility);
      for (const controller of pending.values()) controller.abort();
      for (const bitmap of cache.values()) release(bitmap);
      delete canvas.dataset.frame;
      if (label) label.textContent = "001";
    },
  };
}

export default function FrameSequence({
  active,
  particles,
}: {
  active: boolean;
  particles: boolean;
}) {
  const holder = useRef<HTMLDivElement>(null);
  const player = useRef<ReturnType<typeof play>>(undefined);
  const requested = useRef(particles);
  useEffect(() => {
    requested.current = particles;
    player.current?.setParticles(particles);
  }, [particles]);
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    if (!active) return;
    const compact = matchMedia("(max-width: 900px)");
    const network = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;

    function sync() {
      player.current?.dispose();
      player.current = undefined;
      const saveData = !!network?.saveData;
      player.current = play(
        canvas,
        compact.matches || saveData,
        holder.current!,
        saveData,
      );
      player.current?.setParticles(requested.current);
    }
    sync();
    compact.addEventListener("change", sync);
    return () => {
      compact.removeEventListener("change", sync);
      player.current?.dispose();
      player.current = undefined;
    };
  }, [active]);
  return (
    <div className="frame-stage" aria-hidden="true">
      <div className="film">
        <canvas ref={ref} />
      </div>
      <div ref={holder} className="particle-field" />
    </div>
  );
}
