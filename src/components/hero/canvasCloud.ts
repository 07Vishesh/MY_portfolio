// Mobile uses a projected ring on a small 2D surface. It needs neither
// floating-point render targets nor a second scroll or animation loop.
const tau = Math.PI * 2;
function ease(t: number) {
  t = Math.max(0, Math.min(1, t));
  return t * t * (3 - 2 * t);
}

export function mountCanvasCloud(
  holder: HTMLElement,
  frame: HTMLCanvasElement,
  opening: HTMLElement,
  schedule: () => void,
) {
  const film = frame.parentElement!;
  const canvas = document.createElement("canvas");
  const surface = canvas.getContext("2d");
  const sample = document.createElement("canvas");
  sample.width = 128;
  sample.height = 72;
  const brush = sample.getContext("2d", { willReadFrequently: true });
  if (!surface || !brush) return;
  const ctx = surface;
  const count = 12000;
  const points = Array.from({ length: count }, () => {
    const a = Math.random() * tau,
      b = Math.random() * tau;
    const tube = 0.145 + 0.024 * Math.sin(3 * a);
    const radius = 0.34 + tube * Math.cos(b) + 0.037 * Math.sin(2 * a);
    const x = radius * Math.cos(a);
    const y =
      radius * Math.sin(a) * 0.64 +
      tube * Math.sin(b) * 0.77 +
      0.026 * Math.cos(3 * a);
    const u = (Math.random() - 0.5) * 0.96;
    const v = (Math.random() - 0.5) * 0.86;
    const index = (Math.floor(36 + v * 72) * 128 + Math.floor(64 + u * 72)) * 4;
    return {
      x,
      y,
      u,
      v,
      index,
      delay: Math.random() * 0.22,
      light: Math.random() ** 3,
    };
  });
  canvas.dataset.points = String(count);
  holder.append(canvas);
  let diameter = 0,
    filmHeight = 0,
    lastBlend = -1,
    lastFrame = 0;
  let colors: Uint8ClampedArray | undefined;
  function resize() {
    const rect = film.getBoundingClientRect(),
      gap = opening.getBoundingClientRect();
    filmHeight = Math.max(rect.height, (rect.width * 9) / 16);
    diameter = Math.min(filmHeight * 0.66, gap.width * 0.91, gap.height * 0.86);
    const side = Math.ceil(Math.max(filmHeight * 1.1, diameter * 1.35));
    canvas.width = canvas.height = Math.min(
      800,
      Math.ceil(side * Math.min(devicePixelRatio, 1.75)),
    );
    Object.assign(canvas.style, {
      position: "absolute",
      width: side + "px",
      height: side + "px",
      left: rect.left + (rect.width - side) / 2 + "px",
      top: rect.top + (rect.height - side) / 2 + "px",
    });
    film.style.setProperty("--glass-radius", filmHeight * 0.464 + "px");
    const scale = canvas.width / side;
    ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2);
    ctx.globalCompositeOperation = "lighter";
    lastBlend = -1;
    schedule();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(film);
  observer.observe(opening);
  observer.observe(holder);
  resize();
  function update(
    _now: number,
    blend: number,
    frameNumber: number,
    paint: (context: CanvasRenderingContext2D) => void,
  ) {
    const changed = blend < 0.94 && frameNumber !== lastFrame;
    if (blend === lastBlend && !changed) return;
    lastBlend = blend;
    if (!blend) {
      holder.removeAttribute("data-ready");
      film.style.removeProperty("--dissolve");
      return;
    }
    if (changed) {
      paint(brush!);
      colors = brush!.getImageData(0, 0, 128, 72).data;
      lastFrame = frameNumber;
    }
    const turn = -1.18 + blend * 0.36,
      cos = Math.cos(turn),
      sin = Math.sin(turn);
    const fade = ease(blend / 0.38);
    ctx.clearRect(-filmHeight, -filmHeight, 2 * filmHeight, 2 * filmHeight);
    ctx.fillStyle = "#f4f0ff";
    for (const p of points) {
      const t = ease((blend - p.delay) / (0.94 - p.delay));
      const source = colors
        ? (colors[p.index] + 2 * colors[p.index + 1] + colors[p.index + 2]) /
          1020
        : 0;
      const brightness = ease((source - 0.15) / 0.6);
      const alpha =
        fade *
        ((1 - t) * brightness * (0.15 + 0.65 * p.light) +
          t * (0.075 + 0.81 * p.light));
      if (alpha < 0.015) continue;
      const swirl = t * (1 - t) * 1.45;
      const x =
        (p.u - p.v * swirl) * filmHeight * (1 - t) +
        (cos * p.x - sin * p.y) * diameter * t;
      const y =
        (p.v + p.u * swirl) * filmHeight * (1 - t) +
        (sin * p.x + cos * p.y) * diameter * t;
      const size = (0.75 + 0.85 * p.light) * Math.max(0.85, diameter / 310);
      ctx.globalAlpha = alpha;
      ctx.fillRect(x, y, size, size);
    }
    film.style.setProperty("--dissolve", String(blend));
    holder.setAttribute("data-ready", "");
  }
  return {
    update,
    dispose() {
      observer.disconnect();
      canvas.remove();
      holder.removeAttribute("data-ready");
      film.style.removeProperty("--glass-radius");
      film.style.removeProperty("--dissolve");
    },
  };
}
